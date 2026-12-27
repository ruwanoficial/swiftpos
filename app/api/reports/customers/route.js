import { reportContext, readPages, orderRows } from "@/lib/utils/sales.mjs";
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
      "total,customer_id,customers(id,name,phone,email,points_balance,loyalty_tier,created_at)",
      range,
    );

    // Customer spending map
    const custMap = {};
    for (const o of orders ?? []) {
      if (!o.customer_id) continue;
      const c = o.customers;
      if (!custMap[o.customer_id]) {
        custMap[o.customer_id] = {
          id: o.customer_id,
          name: c?.name ?? "Unknown",
          phone: c?.phone ?? null,
          email: c?.email ?? null,
          points: c?.points_balance ?? 0,
          tier: c?.loyalty_tier ?? "bronze",
          orders: 0,
          totalSpent: 0,
          avgOrder: 0,
        };
      }
      custMap[o.customer_id].orders += 1;
      custMap[o.customer_id].totalSpent += o.total;
    }

    const topCustomers = Object.values(custMap)
      .map((c) => ({
        ...c,
        avgOrder: c.orders > 0 ? c.totalSpent / c.orders : 0,
      }))
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 20);

    // New customers by day
    const allCustomers = await readPages(
      admin
        .from("customers")
        .select("id, created_at")
        .eq("shop_id", shopId)
        .gte("created_at", range.start)
        .lt("created_at", range.end),
    );

    const newByDay = {};
    for (const c of allCustomers ?? []) {
      const day = clock.day(c.created_at);
      newByDay[day] = (newByDay[day] ?? 0) + 1;
    }
    const newCustomersChart = Object.entries(newByDay)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Total customers
    const { count: totalCustomers, error: countError } = await admin
      .from("customers")
      .select("id", { count: "exact", head: true })
      .eq("shop_id", shopId);

    if (countError) throw countError;
    const walkinRevenue = (orders ?? [])
      .filter((o) => !o.customer_id)
      .reduce((s, o) => s + o.total, 0);
    const trackedRevenue = (orders ?? [])
      .filter((o) => o.customer_id)
      .reduce((s, o) => s + o.total, 0);

    return NextResponse.json({
      summary: {
        totalCustomers: totalCustomers ?? 0,
        newInPeriod: (allCustomers ?? []).length,
        uniqueActiveCustomers: Object.keys(custMap).length,
        walkinRevenue,
        trackedRevenue,
      },
      topCustomers,
      newCustomersChart,
    });
  } catch (error) {
    console.error("[reports/customers]", error.code ?? error.message);
    const invalid = error instanceof RangeError;
    return NextResponse.json(
      {
        error: invalid
          ? "Choose a valid date range."
          : "Unable to load the customers report. Retry or contact the administrator.",
      },
      { status: invalid ? 400 : 500 },
    );
  }
}
