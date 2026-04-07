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
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const fromDate = from ? new Date(from) : new Date(Date.now() - 30 * 86400000);
  const toDate = to ? new Date(to) : new Date();
  toDate.setHours(23, 59, 59, 999);
  const shopId = profile.shop_id;

  const { data: orders } = await admin
    .from("orders")
    .select("id, total, customer_id, completed_at, customers(id, name, phone, email, points_balance, loyalty_tier, created_at)")
    .eq("shop_id", shopId)
    .eq("status", "completed")
    .gte("completed_at", fromDate.toISOString())
    .lte("completed_at", toDate.toISOString());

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
    .map(c => ({ ...c, avgOrder: c.orders > 0 ? c.totalSpent / c.orders : 0 }))
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 20);

  // New customers by day
  const { data: allCustomers } = await admin
    .from("customers")
    .select("id, created_at")
    .eq("shop_id", shopId)
    .gte("created_at", fromDate.toISOString())
    .lte("created_at", toDate.toISOString());

  const newByDay = {};
  for (const c of allCustomers ?? []) {
    const day = c.created_at.slice(0, 10);
    newByDay[day] = (newByDay[day] ?? 0) + 1;
  }
  const newCustomersChart = Object.entries(newByDay)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Total customers
  const { count: totalCustomers } = await admin
    .from("customers")
    .select("id", { count: "exact", head: true })
    .eq("shop_id", shopId);

  const walkinRevenue = (orders ?? []).filter(o => !o.customer_id).reduce((s, o) => s + o.total, 0);
  const trackedRevenue = (orders ?? []).filter(o => o.customer_id).reduce((s, o) => s + o.total, 0);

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
}
