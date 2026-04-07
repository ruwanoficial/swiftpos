import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
    const shopId = profile.shop_id;

    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    if (!from || !to) return NextResponse.json({ error: "from and to are required" }, { status: 400 });

    const toEnd = to + "T23:59:59.999Z";

    // Revenue from completed orders
    const { data: orders } = await supabase
      .from("orders")
      .select("total, subtotal, tax_amount, discount_amount, coupon_discount, points_discount, completed_at")
      .eq("shop_id", shopId)
      .eq("status", "completed")
      .gte("completed_at", from)
      .lte("completed_at", toEnd);

    // Expenses
    const { data: expenses } = await supabase
      .from("expenses")
      .select("amount, expense_date, category_name, expense_categories(name, color)")
      .eq("shop_id", shopId)
      .gte("expense_date", from.substring(0, 10))
      .lte("expense_date", to.substring(0, 10));

    // Monthly breakdown for chart
    const monthlyMap = {};
    const addMonth = (dateStr, key, val) => {
      const month = dateStr.substring(0, 7); // YYYY-MM
      if (!monthlyMap[month]) monthlyMap[month] = { month, revenue: 0, expenses: 0, net: 0 };
      monthlyMap[month][key] += val;
      monthlyMap[month].net = monthlyMap[month].revenue - monthlyMap[month].expenses;
    };

    let totalRevenue = 0, totalTax = 0, totalDiscount = 0;
    (orders ?? []).forEach(o => {
      totalRevenue += Number(o.total ?? 0);
      totalTax += Number(o.tax_amount ?? 0);
      totalDiscount += Number(o.discount_amount ?? 0) + Number(o.coupon_discount ?? 0) + Number(o.points_discount ?? 0);
      addMonth(o.completed_at, "revenue", Number(o.total ?? 0));
    });

    let totalExpenses = 0;
    const expenseByCategory = {};
    (expenses ?? []).forEach(e => {
      const amt = Number(e.amount ?? 0);
      totalExpenses += amt;
      addMonth(e.expense_date + "T00:00:00Z", "expenses", amt);
      const catName = e.expense_categories?.name ?? e.category_name ?? "Uncategorized";
      const catColor = e.expense_categories?.color ?? "#6B7280";
      if (!expenseByCategory[catName]) expenseByCategory[catName] = { name: catName, color: catColor, amount: 0 };
      expenseByCategory[catName].amount += amt;
    });

    const netProfit = totalRevenue - totalExpenses;
    const profitMargin = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : "0.0";

    const monthlyChart = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));
    const expenseCategories = Object.values(expenseByCategory).sort((a, b) => b.amount - a.amount);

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
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
