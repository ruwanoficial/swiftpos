
import { Wallet as UiWallet, ShoppingBag as UiShoppingBag, Users as UiUsers, TriangleAlert as UiTriangleAlert, Globe as UiGlobe, ChartColumn as UiChartColumn } from "lucide-react";
import {calendar,orderRows,soldItems} from "@/lib/utils/sales.mjs";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils/format";
import Link from "next/link";
import DashboardCharts, { TopProductsChart } from "./DashboardCharts";

export const metadata = { title: "Dashboard" };

// ── Data helpers ──────────────────────────────────────────────────────────────

async function getStats(supabase, shopId, sales, today) {
  const todays=sales.filter(o=>o.date===today)
  const [totalCustomers, lowStock, pendingStorefront] = await Promise.all([
      supabase.from("customers").select("id", { count: "exact", head: true }).eq("shop_id", shopId),
      supabase.from("products").select("id", { count: "exact", head: true })
        .eq("shop_id", shopId).eq("track_stock", true).eq("is_active", true).lt("stock_quantity", 5),
      supabase.from("storefront_orders").select("id", { count: "exact", head: true })
        .eq("shop_id", shopId).eq("status", "pending"),
    ]);

  for(const result of [totalCustomers,lowStock,pendingStorefront])if(result.error)throw result.error;
  return {
    ordersToday: todays.length,
    revenueToday: todays.reduce((s, o) => s + Number(o.total), 0),
    totalCustomers: totalCustomers.count ?? 0,
    lowStock: lowStock.count ?? 0,
    pendingStorefront: pendingStorefront.count ?? 0,
  };
}

function buckets(sales,today,n,monthly=false){
  const result=Array.from({length:n},(_,i)=>{
    const date=new Date(today)
    if(monthly){date.setUTCDate(1);date.setUTCMonth(date.getUTCMonth()+i-n+1)}
    else date.setUTCDate(date.getUTCDate()+i-n+1)
    const key=date.toISOString().slice(0,monthly?7:10)
    const label=date.toLocaleDateString("en-LK",{timeZone:"UTC",month:"short",...(monthly?{year:"2-digit"}:{day:"numeric"})})
    return {key,label,revenue:0,orders:0}
  })
  const index=new Map(result.map(b=>[b.key,b]))
  for(const sale of sales){
    const bucket=index.get(sale.date.slice(0,monthly?7:10))
    if(bucket){bucket.revenue+=Number(sale.total);bucket.orders++}
  }
  return result
}

async function getTopProducts(supabase,shopId,sales){
  const map=new Map()
  {
    const items=await soldItems(supabase,shopId,sales,"product_name")
    for(const item of items){
      const row=map.get(item.product_name)??{name:item.product_name,qty:0,revenue:0}
      row.qty+=item.quantity;row.revenue+=Number(item.total)
      map.set(row.name,row)
    }
  }
  return [...map.values()].sort((a,b)=>b.qty-a.qty).slice(0,5)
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
  if(!user)return null
  const { data: profile } = await supabase.from("users").select("shop_id, full_name,shops(timezone)").eq("id", user.id).single();
  if(!profile?.shop_id)return null
  const shopId=profile.shop_id
  const clock=calendar(profile.shops?.timezone)
  const today=clock.day(Date.now())
  const start=new Date(today)
  start.setUTCDate(1);start.setUTCMonth(start.getUTCMonth()-5)
  const last30=new Date(Date.parse(today)-29*86400000).toISOString().slice(0,10)
  let stats,chartData,topProducts,lowStockItems,pendingOrders,recent
  try{
    const sales=await orderRows(supabase,shopId,"order_number,total,status,customers(name)",clock.range(start.toISOString().slice(0,10),today))
    for(const sale of sales)sale.date=clock.day(sale.completed_at)
    recent=sales.slice(0,5)
    chartData={data7d:buckets(sales,today,7),data30d:buckets(sales,today,30),data6m:buckets(sales,today,6,true)}
    ;[stats,topProducts,lowStockItems,pendingOrders]=await Promise.all([
      getStats(supabase,shopId,sales,today),
      getTopProducts(supabase,shopId,sales.filter(o=>o.date>=last30)),
      getLowStockItems(supabase,shopId),getPendingStorefrontOrders(supabase,shopId)])
  }catch(error){
    console.error("[dashboard]",error.code??error.message)
    return <div className="p-6" role="alert">Dashboard data unavailable. <Link className="underline" href="/orders">Check saved orders</Link></div>
  }
  const hour = Number(clock.local(Date.now()).slice(11,13))
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5 [overflow-wrap:anywhere]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {greeting}, {profile.full_name.split(" ")[0]}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-0.5 text-sm">Here&apos;s what&apos;s happening today.</p>
        </div>
        <Link href="/pos"
          className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          Open POS
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 [&>*:first-child]:col-span-2 lg:[&>*:first-child]:col-span-1">
        <StatCard label="Today's Revenue" value={formatCurrency(stats.revenueToday)} icon={<UiWallet aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} color="green" />
        <StatCard label="Orders Today" href="/orders" value={stats.ordersToday} icon={<UiShoppingBag aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} color="blue" />
        <StatCard label="Customers" value={stats.totalCustomers} icon={<UiUsers aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} color="purple" />
        <StatCard label="Low Stock" value={stats.lowStock} icon={<UiTriangleAlert aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} color={stats.lowStock > 0 ? "red" : "gray"} href="/inventory" />
        <StatCard label="Pending Orders" value={stats.pendingStorefront} icon={<UiGlobe aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} color={stats.pendingStorefront > 0 ? "orange" : "gray"} href="/online-orders" />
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
                <p className="text-3xl mb-2"><UiChartColumn aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></p>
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
                  <span className="text-amber-500"><UiTriangleAlert aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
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
                  <span><UiGlobe aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
                  <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Pending Storefront Orders</h2>
                </div>
                <Link href="/online-orders" className="text-xs text-violet-600 dark:text-violet-400 font-semibold hover:opacity-70">View all →</Link>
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
          <RecentOrdersSection orders={recent} clock={clock} />
        </div>
      </div>
    </div>
  );
}

function RecentOrdersSection({orders,clock}) {
  return (
    <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl border border-gray-200 dark:border-white/10 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 dark:border-white/10">
        <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Recent POS sales</h2>
        <Link href="/orders" className="text-xs text-violet-600 dark:text-violet-400 font-semibold hover:opacity-70">View all →</Link>
      </div>
      {!orders?.length ? (
        <div className="p-8 text-center">
          <p className="text-slate-600 dark:text-slate-300 text-sm">No completed sales in the last six months.</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-50 dark:divide-white/5">
          {orders.map((order) => (
            <Link key={order.id} href={`/orders/${order.id}`}
              className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 dark:hover:bg-white/3 transition-colors">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{order.order_number}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{order.customers?.name ?? "Walk-in"} · {clock.local(order.completed_at).replace("T"," ").slice(0,16)}</p>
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
