import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils/format";
import Link from "next/link";
import DashboardCharts, { TopProductsChart } from "./DashboardCharts";

export const metadata = { title: "Dashboard" };

// ── Data helpers ──────────────────────────────────────────────────────────────

async function getStats(supabase, shopId) {
  const today = new Date(); today.setHours(0, 0, 0, 0);

  const [ordersToday, revenueToday, totalCustomers, lowStock, pendingStorefront] =
    await Promise.all([
      supabase.from("orders").select("id", { count: "exact", head: true })
        .eq("shop_id", shopId).eq("status", "completed").gte("completed_at", today.toISOString()),
      supabase.from("orders").select("total")
        .eq("shop_id", shopId).eq("status", "completed").gte("completed_at", today.toISOString()),
      supabase.from("customers").select("id", { count: "exact", head: true }).eq("shop_id", shopId),
      supabase.from("products").select("id", { count: "exact", head: true })
        .eq("shop_id", shopId).eq("track_stock", true).eq("is_active", true).lt("stock_quantity", 5),
      supabase.from("storefront_orders").select("id", { count: "exact", head: true })
        .eq("shop_id", shopId).eq("status", "pending"),
    ]);

  return {
    ordersToday: ordersToday.count ?? 0,
    revenueToday: (revenueToday.data ?? []).reduce((s, o) => s + Number(o.total), 0),
    totalCustomers: totalCustomers.count ?? 0,
    lowStock: lowStock.count ?? 0,
    pendingStorefront: pendingStorefront.count ?? 0,
  };
}

function buildDayBuckets(n) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (n - 1 - i)); d.setHours(0, 0, 0, 0);
    return { date: d, label: d.toLocaleDateString("en-LK", { month: "short", day: "numeric" }), revenue: 0, orders: 0 };
  });
}

function buildMonthBuckets(n) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (n - 1 - i)); d.setHours(0, 0, 0, 0);
    return { date: d, label: d.toLocaleDateString("en-LK", { month: "short", year: "2-digit" }), revenue: 0, orders: 0 };
  });
}

async function getChartData(supabase, shopId) {
  const sixMonthsAgo = new Date(); sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6); sixMonthsAgo.setDate(1); sixMonthsAgo.setHours(0, 0, 0, 0);

  const { data: orders } = await supabase
    .from("orders")
    .select("total, completed_at")
    .eq("shop_id", shopId)
    .eq("status", "completed")
    .gte("completed_at", sixMonthsAgo.toISOString())
    .order("completed_at");

  const buckets7  = buildDayBuckets(7);
  const buckets30 = buildDayBuckets(30);
  const buckets6m = buildMonthBuckets(6);

  for (const order of orders ?? []) {
    const d = new Date(order.completed_at);
    const rev = Number(order.total);

    // 7d
    const b7 = buckets7.find(b => {
      const next = new Date(b.date); next.setDate(next.getDate() + 1);
      return d >= b.date && d < next;
    });
    if (b7) { b7.revenue += rev; b7.orders++; }

    // 30d
    const b30 = buckets30.find(b => {
      const next = new Date(b.date); next.setDate(next.getDate() + 1);
      return d >= b.date && d < next;
    });
    if (b30) { b30.revenue += rev; b30.orders++; }

    // 6m
    const b6m = buckets6m.find(b => {
      const next = new Date(b.date); next.setMonth(next.getMonth() + 1);
      return d >= b.date && d < next;
    });
    if (b6m) { b6m.revenue += rev; b6m.orders++; }
  }

  return { data7d: buckets7, data30d: buckets30, data6m: buckets6m };
}

async function getTopProducts(supabase, shopId) {
  const monthAgo = new Date(); monthAgo.setMonth(monthAgo.getMonth() - 1);
  const { data: items } = await supabase
    .from("order_items")
    .select("product_name, quantity, total")
    .eq("shop_id", shopId)
    .gte("created_at", monthAgo.toISOString());

  const map = {};
  for (const item of items ?? []) {
    if (!map[item.product_name]) map[item.product_name] = { name: item.product_name, qty: 0, revenue: 0 };
    map[item.product_name].qty += item.quantity;
    map[item.product_name].revenue += Number(item.total);
  }

  return Object.values(map)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5)
    .map(p => ({ ...p, name: p.name.length > 18 ? p.name.slice(0, 18) + "…" : p.name }));
}

async function getLowStockItems(supabase, shopId) {
  const { data } = await supabase
    .from("products")
    .select("id, name, stock_quantity, low_stock_threshold")
    .eq("shop_id", shopId)
    .eq("track_stock", true)
    .eq("is_active", true)
    .lt("stock_quantity", 5)
    .order("stock_quantity")
    .limit(5);
  return data ?? [];
}

async function getPendingStorefrontOrders(supabase, shopId) {
  const { data } = await supabase
    .from("storefront_orders")
    .select("id, order_number, total, created_at")
    .eq("shop_id", shopId)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(4);
  return data ?? [];
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id, full_name").eq("id", user.id).single();
  const shopId = profile.shop_id;

  const [stats, chartData, topProducts, lowStockItems, pendingOrders] = await Promise.all([
    getStats(supabase, shopId),
    getChartData(supabase, shopId),
    getTopProducts(supabase, shopId),
    getLowStockItems(supabase, shopId),
    getPendingStorefrontOrders(supabase, shopId),
  ]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {greeting}, {profile.full_name.split(" ")[0]}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-0.5 text-sm">Here&apos;s what&apos;s happening today.</p>
        </div>
        <Link href="/pos"
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          Open POS
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard label="Today's Revenue" value={formatCurrency(stats.revenueToday)} icon="💰" color="green" />
        <StatCard label="Orders Today" value={stats.ordersToday} icon="🛍️" color="blue" />
        <StatCard label="Customers" value={stats.totalCustomers} icon="👥" color="purple" />
        <StatCard label="Low Stock" value={stats.lowStock} icon="⚠️" color={stats.lowStock > 0 ? "red" : "gray"} href="/inventory" />
        <StatCard label="Pending Orders" value={stats.pendingStorefront} icon="🌐" color={stats.pendingStorefront > 0 ? "orange" : "gray"} href="/storefront-admin" />
      </div>

      {/* Revenue chart */}
      <DashboardCharts data7d={chartData.data7d} data30d={chartData.data30d} data6m={chartData.data6m} />

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Top products chart */}
        <div className="lg:col-span-1">
          {topProducts.length > 0
            ? <TopProductsChart products={topProducts} />
            : (
              <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl border border-gray-200 dark:border-white/10 p-6 flex flex-col items-center justify-center h-full min-h-[200px]">
                <p className="text-3xl mb-2">📊</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Top Products</p>
                <p className="text-xs text-gray-400 mt-1 text-center">Make your first sale to see top products here</p>
              </div>
            )
          }
        </div>

        {/* Low stock + storefront orders */}
        <div className="lg:col-span-2 flex flex-col gap-4">

          {/* Low stock */}
          {lowStockItems.length > 0 && (
            <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl border border-gray-200 dark:border-white/10 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-amber-500">⚠️</span>
                  <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Low Stock</h2>
                </div>
                <Link href="/inventory" className="text-xs text-violet-600 dark:text-violet-400 font-semibold hover:opacity-70">View all →</Link>
              </div>
              <div className="divide-y divide-gray-50 dark:divide-white/5">
                {lowStockItems.map((p) => (
                  <div key={p.id} className="flex items-center justify-between px-5 py-3">
                    <span className="text-sm text-gray-800 dark:text-gray-200 truncate">{p.name}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      p.stock_quantity === 0
                        ? "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400"
                        : "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400"
                    }`}>
                      {p.stock_quantity === 0 ? "Out of stock" : `${p.stock_quantity} left`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pending storefront orders */}
          {pendingOrders.length > 0 && (
            <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl border border-gray-200 dark:border-white/10 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <span>🌐</span>
                  <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Pending Storefront Orders</h2>
                </div>
                <Link href="/storefront-admin" className="text-xs text-violet-600 dark:text-violet-400 font-semibold hover:opacity-70">View all →</Link>
              </div>
              <div className="divide-y divide-gray-50 dark:divide-white/5">
                {pendingOrders.map((o) => (
                  <div key={o.id} className="flex items-center justify-between px-5 py-3">
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{o.order_number}</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(o.total)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent orders */}
          <RecentOrdersSection supabase={supabase} shopId={shopId} />
        </div>
      </div>
    </div>
  );
}

async function RecentOrdersSection({ supabase, shopId }) {
  const { data: orders } = await supabase
    .from("orders")
    .select("id, order_number, total, status, completed_at, customers(name)")
    .eq("shop_id", shopId)
    .order("completed_at", { ascending: false })
    .limit(6);

  return (
    <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl border border-gray-200 dark:border-white/10 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 dark:border-white/10">
        <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Recent Orders</h2>
        <Link href="/orders" className="text-xs text-violet-600 dark:text-violet-400 font-semibold hover:opacity-70">View all →</Link>
      </div>
      {!orders?.length ? (
        <div className="p-8 text-center">
          <p className="text-gray-400 dark:text-gray-600 text-sm">No orders yet. Open the POS to make your first sale.</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-50 dark:divide-white/5">
          {orders.map((order) => (
            <Link key={order.id} href={`/orders/${order.id}`}
              className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 dark:hover:bg-white/3 transition-colors">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{order.order_number}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">{order.customers?.name ?? "Walk-in"}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(order.total)}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  order.status === "completed" ? "bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400"
                  : order.status === "refunded" ? "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400"
                  : "bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400"
                }`}>{order.status}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon, color, href }) {
  const colors = {
    green:  "bg-green-50 dark:bg-green-500/15 text-green-600 dark:text-green-400",
    blue:   "bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400",
    purple: "bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400",
    red:    "bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400",
    orange: "bg-orange-50 dark:bg-orange-500/15 text-orange-600 dark:text-orange-400",
    gray:   "bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400",
  };

  const card = (
    <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl border border-gray-200 dark:border-white/10 p-4 hover:shadow-sm transition-shadow">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg mb-3 ${colors[color]}`}>{icon}</div>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
    </div>
  );

  return href ? <Link href={href} className="block">{card}</Link> : card;
}
