import { reportContext, soldItems, orderRows } from "@/lib/utils/sales.mjs";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { shopId, clock, range, from, to } = await reportContext(
      supabase,
      user.id,
      new URL(req.url).searchParams,
    );
    const orders = await orderRows(
      admin,
      shopId,
      "order_number,total,subtotal,discount_amount,coupon_discount,points_discount,tax_amount,payment_method,customer_id,user_id,customers(name),users(full_name)",
      range,
    );

    // Fetch order items for product/category breakdown
    const orderItems = await soldItems(
      admin,
      shopId,
      orders,
      "product_id,product_name,unit_price,products(category_id,categories(name))",
    );
    const revenueByDay = {};
    for (const o of orders ?? []) {
      const day = clock.day(o.completed_at);
      if (!revenueByDay[day])
        revenueByDay[day] = { date: day, revenue: 0, orders: 0 };
      revenueByDay[day].revenue += o.total;
      revenueByDay[day].orders += 1;
    }
    const revenueChart = Object.values(revenueByDay).sort((a, b) =>
      a.date.localeCompare(b.date),
    );

    // ── Top products ──────────────────────────────────────────────────────────
    const productMap = Object.create(null);
    for (const item of orderItems) {
      const key = item.product_id ?? item.product_name;
      if (!productMap[key])
        productMap[key] = {
          name: item.product_name,
          quantity: 0,
          revenue: 0,
          profit: 0,
        };
      productMap[key].quantity += item.quantity;
      productMap[key].revenue += item.total;
      productMap[key].profit +=
        (item.unit_price - (item.cost_price ?? 0)) * item.quantity;
    }
    const topProducts = Object.values(productMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    // ── Sales by category ─────────────────────────────────────────────────────
    const catMap = Object.create(null);
    for (const item of orderItems) {
      const cat = item.products?.categories?.name ?? "Uncategorized";
      if (!catMap[cat]) catMap[cat] = { name: cat, revenue: 0, quantity: 0 };
      catMap[cat].revenue += item.total;
      catMap[cat].quantity += item.quantity;
    }
    const byCategory = Object.values(catMap).sort(
      (a, b) => b.revenue - a.revenue,
    );

    // ── Payment methods ───────────────────────────────────────────────────────
    const methodMap = {};
    for (const o of orders ?? []) {
      const m = o.payment_method ?? "unknown";
      if (!methodMap[m]) methodMap[m] = { method: m, count: 0, total: 0 };
      methodMap[m].count += 1;
      methodMap[m].total += o.total;
    }
    const byMethod = Object.values(methodMap).sort((a, b) => b.total - a.total);

    // ── Summary ───────────────────────────────────────────────────────────────
    const totalRevenue = (orders ?? []).reduce((s, o) => s + o.total, 0);
    const totalOrders = (orders ?? []).length;
    const totalItemsSold = orderItems.reduce((s, i) => s + i.quantity, 0);
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const totalProfit =
      totalRevenue -
      orders.reduce((s, o) => s + Number(o.tax_amount ?? 0), 0) -
      orderItems.reduce((s, i) => s + (i.cost_price ?? 0) * i.quantity, 0);
    const totalDiscounts = (orders ?? []).reduce(
      (s, o) =>
        s +
        (o.discount_amount ?? 0) +
        (o.coupon_discount ?? 0) +
        (o.points_discount ?? 0),
      0,
    );

    return NextResponse.json({
      summary: {
        totalTax: orders.reduce((s, o) => s + Number(o.tax_amount ?? 0), 0),
        totalRevenue,
        totalOrders,
        totalItemsSold,
        avgOrderValue,
        totalProfit,
        totalDiscounts,
      },
      revenueChart,
      topProducts,
      byCategory,
      byMethod,
      orders: orders
        .slice(0, 100)
        .map((o) => ({ ...o, localDate: clock.local(o.completed_at) })),
    });
  } catch (error) {
    console.error("[reports/sales]", error.code ?? error.message);
    const invalid = error instanceof RangeError;
    return NextResponse.json(
      {
        error: invalid
          ? "Choose a valid date range."
          : "Unable to load the sales report. Retry or contact the administrator.",
      },
      { status: invalid ? 400 : 500 },
    );
  }
}
