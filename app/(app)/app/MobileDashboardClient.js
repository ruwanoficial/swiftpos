"use client";
import { Hand as UiHand, Sparkles as UiSparkles } from "lucide-react";


import Link from "next/link";
import { formatCurrency } from "@/lib/utils/format";
import { TrendingUp, TrendingDown, ShoppingBag, Users, Clock, AlertTriangle, ChevronRight, Package } from "lucide-react";

// SVG sparkline — no deps needed
function Sparkline({ data, color = "#a78bfa" }) {
  if (!data || data.length < 2) return null;
  const values = data.map(d => d.revenue);
  const max = Math.max(...values, 1);
  const W = 200, H = 48;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * W;
    const y = H - (v / max) * (H - 8) - 4;
    return `${x},${y}`;
  });
  const polyline = pts.join(" ");
  const area = `M${pts[0]} L${pts.slice(1).join(" L")} L${W},${H} L0,${H} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-12" preserveAspectRatio="none">
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#spark-fill)" />
      <polyline points={polyline} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function StatCard({ label, value, icon: Icon, accent = "violet", href }) {
  const colors = {
    violet: "text-violet-400 bg-violet-400/10",
    blue:   "text-blue-400   bg-blue-400/10",
    amber:  "text-amber-400  bg-amber-400/10",
    rose:   "text-rose-400   bg-rose-400/10",
    green:  "text-green-400  bg-green-400/10",
  };
  const cls = colors[accent] ?? colors.violet;
  const inner = (
    <div className="bg-[#1a1a1a] rounded-2xl p-4 flex flex-col gap-2 h-full">
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${cls}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <p className="text-lg font-bold text-white mt-0.5">{value}</p>
      </div>
    </div>
  );
  if (href) return <Link href={href} className="block">{inner}</Link>;
  return inner;
}

function OrderRow({ order }) {
  const statusColor = {
    completed:          "bg-green-500/15 text-green-400",
    pending:            "bg-amber-500/15 text-amber-400",
    refunded:           "bg-rose-500/15  text-rose-400",
    partially_refunded: "bg-orange-500/15 text-orange-400",
    cancelled:          "bg-gray-500/15  text-gray-400",
  }[order.status] ?? "bg-gray-500/15 text-gray-400";

  const label = order.status === "partially_refunded" ? "Part. Refund" : order.status;

  return (
    <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white truncate">
          #{order.order_number}
          {order.customers?.name && (
            <span className="text-gray-500 font-normal ml-1">· {order.customers.name}</span>
          )}
        </p>
      </div>
      <div className="flex items-center gap-2 ml-3 flex-shrink-0">
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${statusColor}`}>
          {label}
        </span>
        <span className="text-sm font-bold text-white">{formatCurrency(order.total)}</span>
      </div>
    </div>
  );
}

function StorefrontOrderRow({ order }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white truncate">#{order.order_number}</p>
        <p className="text-xs text-gray-500 truncate">{order.customer_name}</p>
      </div>
      <span className="text-sm font-bold text-amber-400 ml-3 flex-shrink-0">{formatCurrency(order.total)}</span>
    </div>
  );
}

function LowStockRow({ product }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <div className="w-1.5 h-1.5 rounded-full bg-rose-400 flex-shrink-0" />
        <p className="text-sm text-white truncate">{product.name}</p>
      </div>
      <span className="text-sm font-bold text-rose-400 ml-3 flex-shrink-0">
        {product.stock_quantity === 0 ? "Out of stock" : `${product.stock_quantity} left`}
      </span>
    </div>
  );
}

export default function MobileDashboardClient({
  shop,
  userName,
  greeting,
  stats,
  chart7d,
  recentOrders,
  pendingStorefront,
  lowStock,
}) {
  const { todayRevenue, todayOrders, revenueChange, totalCustomers, pendingStorefront: pendingCount, lowStockCount } = stats;

  const firstName = userName?.split(" ")[0] ?? "there";

  const maxRevenue = Math.max(...chart7d.map(d => d.revenue), 1);

  return (
    <div className="px-4 pt-6 pb-4 space-y-5">

      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-widest">{greeting}</p>
          <h1 className="text-2xl font-bold text-white mt-0.5">{firstName} <UiHand aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></h1>
          <p className="text-sm text-gray-400 mt-0.5">{shop?.name}</p>
        </div>
        {shop?.logo_url && (
          <img src={shop.logo_url} alt={shop.name} className="w-12 h-12 rounded-2xl object-cover border border-white/10" />
        )}
      </div>

      {/* ── Revenue Hero Card ── */}
      <div className="bg-gradient-to-br from-violet-900/50 to-violet-800/20 border border-violet-500/20 rounded-2xl p-5">
        <p className="text-xs text-violet-300/70 font-medium uppercase tracking-widest">Today's Revenue</p>
        <p className="text-4xl font-bold text-white mt-1">{formatCurrency(todayRevenue)}</p>
        <div className="flex items-center gap-3 mt-3">
          {revenueChange !== null ? (
            <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
              revenueChange >= 0 ? "bg-green-500/15 text-green-400" : "bg-rose-500/15 text-rose-400"
            }`}>
              {revenueChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {Math.abs(revenueChange).toFixed(1)}% vs yesterday
            </div>
          ) : (
            <span className="text-xs text-gray-500">No data yesterday</span>
          )}
          <span className="text-xs text-gray-500">{todayOrders} orders</span>
        </div>

        {/* Sparkline */}
        <div className="mt-4 -mx-1">
          <Sparkline data={chart7d} color="#a78bfa" />
        </div>

        {/* Day labels */}
        <div className="flex justify-between mt-1 px-0.5">
          {chart7d.map(d => (
            <span key={d.date} className="text-[9px] text-gray-600 font-medium">{d.day}</span>
          ))}
        </div>
      </div>

      {/* ── 7-Day Bar Chart ── */}
      <div className="bg-[#1a1a1a] rounded-2xl p-4">
        <p className="text-xs text-gray-500 font-semibold uppercase tracking-widest mb-3">7-Day Orders</p>
        <div className="flex items-end gap-1 h-16">
          {chart7d.map(d => {
            const pct = maxRevenue > 0 ? (d.revenue / maxRevenue) * 100 : 0;
            return (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full rounded-t-sm bg-violet-500/20 relative" style={{ height: "52px" }}>
                  <div
                    className="absolute bottom-0 w-full bg-violet-500 rounded-t-sm transition-all"
                    style={{ height: `${Math.max(pct, 2)}%` }}
                  />
                </div>
                <span className="text-[8px] text-gray-600">{d.day}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Total Customers" value={totalCustomers.toLocaleString()} icon={Users} accent="blue" />
        <StatCard label="Pending Online" value={pendingCount} icon={Clock} accent="amber"
          href={pendingCount > 0 ? "/app/orders" : undefined} />
        <StatCard label="Today's Orders" value={todayOrders} icon={ShoppingBag} accent="violet" href="/app/orders" />
        <StatCard label="Low Stock Items" value={lowStockCount} icon={AlertTriangle}
          accent={lowStockCount > 0 ? "rose" : "green"} />
      </div>

      {/* ── Pending Storefront Orders ── */}
      {pendingStorefront.length > 0 && (
        <div className="bg-[#1a1a1a] rounded-2xl p-4">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <p className="text-sm font-semibold text-white">Pending Online Orders</p>
            </div>
            <Link href="/app/orders" className="text-xs text-violet-400 font-medium flex items-center gap-0.5">
              View all <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="mt-2">
            {pendingStorefront.map(o => <StorefrontOrderRow key={o.id} order={o} />)}
          </div>
        </div>
      )}

      {/* ── Low Stock Alerts ── */}
      {lowStock.length > 0 && (
        <div className="bg-[#1a1a1a] rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Package className="w-4 h-4 text-rose-400" />
            <p className="text-sm font-semibold text-white">Low Stock Alerts</p>
          </div>
          <div className="mt-2">
            {lowStock.map(p => <LowStockRow key={p.id} product={p} />)}
          </div>
        </div>
      )}

      {/* ── Recent Orders ── */}
      {recentOrders.length > 0 && (
        <div className="bg-[#1a1a1a] rounded-2xl p-4">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm font-semibold text-white">Recent Orders</p>
            <Link href="/app/orders" className="text-xs text-violet-400 font-medium flex items-center gap-0.5">
              All orders <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="mt-2">
            {recentOrders.map(o => <OrderRow key={o.id} order={o} />)}
          </div>
        </div>
      )}

      {/* ── All Good State ── */}
      {pendingStorefront.length === 0 && lowStock.length === 0 && recentOrders.length === 0 && (
        <div className="text-center py-12">
          <p className="text-4xl mb-3"><UiSparkles aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></p>
          <p className="text-gray-400 text-sm">Everything's running smoothly!</p>
        </div>
      )}
    </div>
  );
}
