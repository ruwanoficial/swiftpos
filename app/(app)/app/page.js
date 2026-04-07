import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils/format";
import { format, subDays, startOfDay } from "date-fns";
import Link from "next/link";
import MobileDashboardClient from "./MobileDashboardClient";

export const metadata = { title: "Dashboard" };

export default async function MobileAppPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("users")
    .select("shop_id, full_name, shops(name, logo_url, storefront_primary_color, slug)")
    .eq("id", user.id)
    .single();

  const shopId = profile.shop_id;
  const shop = profile.shops;

  const today = startOfDay(new Date());
  const yesterday = startOfDay(subDays(new Date(), 1));

  // Parallel data fetch
  const [
    { data: todayOrders },
    { data: yesterdayOrders },
    { data: weekOrders },
    { data: pendingStorefront },
    { data: lowStock },
    { data: recentOrders },
    { count: totalCustomers },
  ] = await Promise.all([
    supabase.from("orders").select("total, status").eq("shop_id", shopId).eq("status", "completed").gte("completed_at", today.toISOString()),
    supabase.from("orders").select("total").eq("shop_id", shopId).eq("status", "completed").gte("completed_at", yesterday.toISOString()).lt("completed_at", today.toISOString()),
    supabase.from("orders").select("total, completed_at").eq("shop_id", shopId).eq("status", "completed").gte("completed_at", subDays(new Date(), 6).toISOString()).order("completed_at"),
    supabase.from("storefront_orders").select("id, order_number, total, customer_name, created_at").eq("shop_id", shopId).eq("status", "pending").order("created_at", { ascending: false }).limit(5),
    supabase.from("products").select("id, name, stock_quantity").eq("shop_id", shopId).eq("track_stock", true).eq("is_active", true).lt("stock_quantity", 5).order("stock_quantity").limit(5),
    supabase.from("orders").select("id, order_number, total, status, completed_at, customers(name)").eq("shop_id", shopId).order("completed_at", { ascending: false }).limit(8),
    supabase.from("customers").select("id", { count: "exact", head: true }).eq("shop_id", shopId),
  ]);

  const todayRevenue   = (todayOrders ?? []).reduce((s, o) => s + Number(o.total), 0);
  const yesterdayRevenue = (yesterdayOrders ?? []).reduce((s, o) => s + Number(o.total), 0);
  const revenueChange  = yesterdayRevenue > 0 ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100 : null;

  // 7-day chart buckets
  const chart7d = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    return { day: format(d, "EEE"), date: format(d, "yyyy-MM-dd"), revenue: 0, orders: 0 };
  });
  for (const o of weekOrders ?? []) {
    const day = format(new Date(o.completed_at), "yyyy-MM-dd");
    const bucket = chart7d.find(b => b.date === day);
    if (bucket) { bucket.revenue += Number(o.total); bucket.orders++; }
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <MobileDashboardClient
      shop={shop}
      userName={profile.full_name}
      greeting={greeting}
      stats={{
        todayRevenue,
        todayOrders: todayOrders?.length ?? 0,
        revenueChange,
        totalCustomers: totalCustomers ?? 0,
        pendingStorefront: pendingStorefront?.length ?? 0,
        lowStockCount: lowStock?.length ?? 0,
      }}
      chart7d={chart7d}
      recentOrders={recentOrders ?? []}
      pendingStorefront={pendingStorefront ?? []}
      lowStock={lowStock ?? []}
    />
  );
}
