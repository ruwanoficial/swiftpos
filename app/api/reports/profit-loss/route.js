import {
  reportContext,
  soldItems,
  readPages,
  orderRows,
} from "@/lib/utils/sales.mjs";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { shopId, clock, range, from, to } = await reportContext(
      supabase,
      user.id,
      new URL(request.url).searchParams,
    );
    const orders = await orderRows(
      supabase,
      shopId,
      "total,subtotal,tax_amount,discount_amount,coupon_discount,points_discount",
      range,
    );

    // Expenses
    const expenses = await readPages(
      supabase
        .from("expenses")
        .select(
          "amount, expense_date, category_name, expense_categories(name, color)",
        )
        .eq("shop_id", shopId)
        .gte("expense_date", from.substring(0, 10))
        .lte("expense_date", to.substring(0, 10)),
    );

    // Monthly breakdown for chart
    const monthlyMap = {};
    const addMonth = (dateStr, key, val) => {
      const month = dateStr.substring(0, 7); // YYYY-MM
      if (!monthlyMap[month])
        monthlyMap[month] = { month, revenue: 0, expenses: 0, net: 0 };
      monthlyMap[month][key] += val;
      monthlyMap[month].net =
        monthlyMap[month].revenue - monthlyMap[month].expenses;
    };

    let totalRevenue = 0,
      totalTax = 0,
      totalDiscount = 0;
    (orders ?? []).forEach((o) => {
      totalRevenue += Number(o.total ?? 0) - Number(o.tax_amount ?? 0);
      totalTax += Number(o.tax_amount ?? 0);
      totalDiscount +=
        Number(o.discount_amount ?? 0) +
        Number(o.coupon_discount ?? 0) +
        Number(o.points_discount ?? 0);
      addMonth(
        clock.day(o.completed_at),
        "revenue",
        Number(o.total ?? 0) - Number(o.tax_amount ?? 0),
      );
    });

    let totalExpenses = 0;
    const expenseByCategory = Object.create(null);
    (expenses ?? []).forEach((e) => {
      const amt = Number(e.amount ?? 0);
      totalExpenses += amt;
      addMonth(e.expense_date + "T00:00:00Z", "expenses", amt);
      const catName =
        e.expense_categories?.name ?? e.category_name ?? "Uncategorized";
      const catColor = e.expense_categories?.color ?? "#6B7280";
      if (!expenseByCategory[catName])
        expenseByCategory[catName] = {
          name: catName,
          color: catColor,
          amount: 0,
        };
      expenseByCategory[catName].amount += amt;
    });

    const lines = await soldItems(supabase, shopId, orders, "product_id");
    const orderDates = new Map(
      orders.map((o) => [o.id, clock.day(o.completed_at)]),
    );
    let costOfGoods = 0;
    for (const line of lines) {
      const cost = Number(line.cost_price ?? 0) * line.quantity;
      costOfGoods += cost;
      addMonth(orderDates.get(line.order_id), "expenses", cost);
    }
    expenseByCategory["Cost of goods sold"] = {
      name: "Cost of goods sold",
      color: "#0D9488",
      amount:
        costOfGoods + (expenseByCategory["Cost of goods sold"]?.amount ?? 0),
    };
    totalExpenses += costOfGoods;
    const netProfit = totalRevenue - totalExpenses;
    const profitMargin =
      totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : "0.0";

    const monthlyChart = Object.values(monthlyMap).sort((a, b) =>
      a.month.localeCompare(b.month),
    );
    const expenseCategories = Object.values(expenseByCategory).sort(
      (a, b) => b.amount - a.amount,
    );

    return NextResponse.json({
      summary: {
        totalRevenue,
        totalExpenses,
        netProfit,
        profitMargin: parseFloat(profitMargin),
        totalTax,
        totalDiscount,
        orderCount: (orders ?? []).length,
        expenseCount: (expenses ?? []).length,
      },
      monthlyChart,
      expenseCategories,
    });
  } catch (error) {
    console.error("[reports/profit-loss]", error.code ?? error.message);
    const invalid = error instanceof RangeError;
    return NextResponse.json(
      {
        error: invalid
          ? "Choose a valid date range."
          : "Unable to load the profit-loss report. Retry or contact the administrator.",
      },
      { status: invalid ? 400 : 500 },
    );
  }
}
