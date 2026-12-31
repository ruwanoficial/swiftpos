import {calendar,orderRows} from "@/lib/utils/sales.mjs";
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
    .select("shop_id, full_name, shops(timezone,name, logo_url, storefront_primary_color, slug)")
    .eq("id", user.id)
    .single();

  if(!profile?.shop_id)return null;
  const shopId = profile.shop_id;
  const shop = profile.shops;

  const clock=calendar(shop.timezone)
  const today=clock.day(Date.now())
  const prior=n=>new Date(Date.parse(today)-n*86400000).toISOString().slice(0,10)
  const yesterday=prior(1)

  // Parallel data fetch
  const [
    weekOrders,
    { data: pendingStorefront,count:pendingTotal },
    { data: lowStock,count:stockTotal },
    { data: recentOrders },
    { count: totalCustomers },
  ] = await Promise.all([
    orderRows(supabase,shopId,"total",clock.range(prior(6),today)),
    supabase.from("storefront_orders").select("id, order_number, total, customer_name, created_at",{count:"exact"}).eq("shop_id", shopId).eq("status", "pending").order("created_at", { ascending: false }).limit(5),
    supabase.from("products").select("id, name, stock_quantity",{count:"exact"}).eq("shop_id", shopId).eq("track_stock", true).eq("is_active", true).lt("stock_quantity", 5).order("stock_quantity").limit(5),
    supabase.from("orders").select("id, order_number, total, status, completed_at, customers(name)").eq("shop_id", shopId).order("completed_at", { ascending: false }).limit(8),
    supabase.from("customers").select("id", { count: "exact", head: true }).eq("shop_id", shopId),
  ]);

  const todayOrders=weekOrders.filter(o=>clock.day(o.completed_at)===today)
  const yesterdayOrders=weekOrders.filter(o=>clock.day(o.completed_at)===yesterday)
  const todayRevenue   = (todayOrders ?? []).reduce((s, o) => s + Number(o.total), 0);
  const yesterdayRevenue = (yesterdayOrders ?? []).reduce((s, o) => s + Number(o.total), 0);
  const revenueChange  = yesterdayRevenue > 0 ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100 : null;

  // 7-day chart buckets
  const chart7d = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(prior(6-i)+"T12:00:00");
    return { day: format(d, "EEE"), date: format(d, "yyyy-MM-dd"), revenue: 0, orders: 0 };
  });
  for (const o of weekOrders ?? []) {
    const day = clock.day(o.completed_at);
    const bucket = chart7d.find(b => b.date === day);
    if (bucket) { bucket.revenue += Number(o.total); bucket.orders++; }
  }

  const hour = Number(clock.local(Date.now()).slice(11,13));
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
        pendingStorefront: pendingTotal ?? pendingStorefront?.length ?? 0,
        lowStockCount: stockTotal ?? lowStock?.length ?? 0,
      }}
      chart7d={chart7d}
      recentOrders={recentOrders ?? []}
      pendingStorefront={pendingStorefront ?? []}
      lowStock={lowStock ?? []}
    />
  );
}
