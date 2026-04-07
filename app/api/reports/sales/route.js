import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(req) {
  const supabase = await createClient();
  const admin = createAdminClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from"); // ISO date string
  const to = searchParams.get("to");

  const fromDate = from ? new Date(from) : new Date(Date.now() - 30 * 86400000);
  const toDate = to ? new Date(to) : new Date();
  toDate.setHours(23, 59, 59, 999);

  const shopId = profile.shop_id;

  // Fetch all completed orders in range
  const { data: orders } = await admin
    .from("orders")
    .select("id, order_number, total, subtotal, discount_amount, coupon_discount, tax_amount, payment_method, completed_at, created_at, customer_id, user_id, customers(full_name), users(full_name)")
    .eq("shop_id", shopId)
    .eq("status", "completed")
    .gte("completed_at", fromDate.toISOString())
    .lte("completed_at", toDate.toISOString())
    .order("completed_at", { ascending: true });

  // Fetch order items for product/category breakdown
  const orderIds = (orders ?? []).map(o => o.id);
  let orderItems = [];
  if (orderIds.length > 0) {
    const { data: items } = await admin
      .from("order_items")
      .select("order_id, product_id, product_name, quantity, unit_price, total, cost_price, products(category_id, categories(name))")
      .in("order_id", orderIds);
    orderItems = items ?? [];
  }

  // ── Revenue by day ────────────────────────────────────────────────────────
  const revenueByDay = {};
  for (const o of orders ?? []) {
    const day = o.completed_at.slice(0, 10);
    if (!revenueByDay[day]) revenueByDay[day] = { date: day, revenue: 0, orders: 0 };
    revenueByDay[day].revenue += o.total;
    revenueByDay[day].orders += 1;
  }
  const revenueChart = Object.values(revenueByDay).sort((a, b) => a.date.localeCompare(b.date));

  // ── Top products ──────────────────────────────────────────────────────────
  const productMap = {};
  for (const item of orderItems) {
    const key = item.product_id ?? item.product_name;
    if (!productMap[key]) productMap[key] = { name: item.product_name, quantity: 0, revenue: 0, profit: 0 };
    productMap[key].quantity += item.quantity;
    productMap[key].revenue += item.total;
    productMap[key].profit += (item.unit_price - (item.cost_price ?? 0)) * item.quantity;
  }
  const topProducts = Object.values(productMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  // ── Sales by category ─────────────────────────────────────────────────────
  const catMap = {};
  for (const item of orderItems) {
    const cat = item.products?.categories?.name ?? "Uncategorized";
    if (!catMap[cat]) catMap[cat] = { name: cat, revenue: 0, quantity: 0 };
    catMap[cat].revenue += item.total;
    catMap[cat].quantity += item.quantity;
  }
  const byCategory = Object.values(catMap).sort((a, b) => b.revenue - a.revenue);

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
  const totalProfit = orderItems.reduce((s, i) => s + (i.unit_price - (i.cost_price ?? 0)) * i.quantity, 0);
  const totalDiscounts = (orders ?? []).reduce((s, o) => s + (o.discount_amount ?? 0) + (o.coupon_discount ?? 0), 0);

  return NextResponse.json({
    summary: { totalRevenue, totalOrders, totalItemsSold, avgOrderValue, totalProfit, totalDiscounts },
    revenueChart,
    topProducts,
    byCategory,
    byMethod,
    orders: (orders ?? []).slice(0, 100), // last 100 for table
  });
}
