"use client";
import Appearance from "@/components/dashboard/Appearance";
import { useState } from "react";
import { Sparkles as UiSparkles } from "lucide-react";

import Link from "next/link";
import { formatCurrency } from "@/lib/utils/format";
import {
  ShoppingBag,
  Users,
  Clock,
  AlertTriangle,
  ChevronRight,
  Package,
} from "lucide-react";

// SVG sparkline — no deps needed
function Sparkline({ data, color = "currentColor" }) {
  if (!data || data.length < 2) return null;
  const values = data.map((d) => d.revenue);
  const max = Math.max(...values, 1);
  const W = 200,
    H = 48;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * W;
    const y = H - (v / max) * (H - 8) - 4;
    return `${x},${y}`;
  });
  const polyline = pts.join(" ");
  const area = `M${pts[0]} L${pts.slice(1).join(" L")} L${W},${H} L0,${H} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-12"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#spark-fill)" />
      <polyline
        points={polyline}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StatCard({ label, value, icon: Icon, accent = "violet", href }) {
  const colors = {
    violet: "text-violet-700 dark:text-violet-300 bg-violet-400/10",
    blue: "text-blue-700 dark:text-blue-400   bg-blue-400/10",
    amber: "text-amber-700 dark:text-amber-400  bg-amber-400/10",
    rose: "text-rose-700 dark:text-rose-400   bg-rose-400/10",
    green: "text-green-700 dark:text-green-400  bg-green-400/10",
  };
  const cls = colors[accent] ?? colors.violet;
  const inner = (
    <div className="bg-white shadow-sm ring-1 ring-slate-200/80 dark:ring-white/10 dark:bg-[#1C1C1E] rounded-2xl p-4 flex flex-col gap-2 h-full">
      <div
        className={`w-8 h-8 rounded-xl flex items-center justify-center ${cls}`}
      >
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
          {label}
        </p>
        <p className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
          {value}
        </p>
      </div>
    </div>
  );
  if (href)
    return (
      <Link href={href} className="block">
        {inner}
      </Link>
    );
  return inner;
}

function OrderRow({ order }) {
  const statusColor =
    {
      completed: "bg-green-500/15 text-green-700 dark:text-green-400",
      pending: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
      refunded: "bg-rose-500/15  text-rose-700 dark:text-rose-400",
      partially_refunded:
        "bg-orange-500/15 text-orange-700 dark:text-orange-400",
      cancelled: "bg-gray-500/15  text-slate-600 dark:text-slate-300",
    }[order.status] ?? "bg-gray-500/15 text-slate-600 dark:text-slate-300";

  const label =
    order.status === "partially_refunded" ? "Part. Refund" : order.status;

  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-200 dark:border-white/5 last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
          #{order.order_number}
          {order.customers?.name && (
            <span className="text-slate-600 dark:text-slate-300 font-normal ml-1">
              · {order.customers.name}
            </span>
          )}
        </p>
      </div>
      <div className="flex items-center gap-2 ml-3 flex-shrink-0">
        <span
          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize ${statusColor}`}
        >
          {label}
        </span>
        <span className="text-sm font-bold text-slate-900 dark:text-white">
          {formatCurrency(order.total)}
        </span>
      </div>
    </div>
  );
}

function StorefrontOrderRow({ order }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-200 dark:border-white/5 last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
          #{order.order_number}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
          {order.customer_name}
        </p>
      </div>
      <span className="text-sm font-bold text-amber-700 dark:text-amber-400 ml-3 flex-shrink-0">
        {formatCurrency(order.total)}
      </span>
    </div>
  );
}

function LowStockRow({ product }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-200 dark:border-white/5 last:border-0">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <div className="w-1.5 h-1.5 rounded-full bg-rose-400 flex-shrink-0" />
        <p className="text-sm text-slate-900 dark:text-white truncate">
          {product.name}
        </p>
      </div>
      <span className="text-sm font-bold text-rose-700 dark:text-rose-400 ml-3 flex-shrink-0">
        {product.stock_quantity === 0
          ? "Out of stock"
          : `${product.stock_quantity} left`}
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
  const {
    todayRevenue,
    todayOrders,
    revenueChange,
    totalCustomers,
    pendingStorefront: pendingCount,
    lowStockCount,
  } = stats;

  const firstName = userName?.split(" ")[0] ?? "there";

  const [metric, select] = useState("revenue");
  const maxOrders = Math.max(1, ...chart7d.map((d) => d.orders));

  return (
    <div className="px-4 pt-6 pb-4 space-y-5">
      <header className="space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <p className="font-semibold text-sm text-slate-600 dark:text-slate-300">
            Appearance
          </p>
          <Appearance />
        </div>
        <div className="flex items-center gap-3">
          {shop?.logo_url && (
            <img
              src={shop.logo_url}
              alt=""
              className="size-12 rounded-xl p-1 bg-white object-contain shrink-0"
            />
          )}
          <div className="min-w-0">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {greeting}, {firstName}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              {shop?.name}
            </h1>
          </div>
        </div>
      </header>
      <Link className="block text-sm underline" href="/locations">Store locations</Link>
      <div className="grid grid-cols-2 gap-2 text-sm font-semibold text-center">
        <Link
          href="/dashboard"
          className="bg-violet-600 text-white rounded-xl px-1 py-3"
        >
          Full dashboard
        </Link>
        <Link
          href="/online-orders"
          className="rounded-xl border border-violet-500/30 text-violet-700 dark:text-violet-300 px-1 py-3"
        >
          Online orders
        </Link>
      </div>
      {/* ── Revenue Hero Card ── */}
      <section className="owner-chart bg-white shadow-sm ring-1 ring-slate-200/80 dark:ring-white/10 dark:bg-[#1C1C1E] rounded-2xl p-4">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Last 7 days
          </span>
          <div
            role="group"
            aria-label="Chart metric"
            className="flex rounded-lg bg-slate-100 dark:bg-white/10 p-1"
          >
            {["revenue", "orders"].map((key) => (
              <button
                type="button"
                key={key}
                aria-pressed={metric === key}
                onClick={() => select(key)}
                className="capitalize rounded-md text-xs font-semibold px-3 py-2 aria-pressed:bg-violet-600 aria-pressed:text-white"
              >
                {key}
              </button>
            ))}
          </div>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Today's {metric}
        </p>
        <p
          aria-live="polite"
          className="text-[clamp(1.5rem,8vw,2.25rem)] font-bold tracking-tight"
        >
          {metric === "revenue" ? formatCurrency(todayRevenue) : todayOrders}
        </p>
        {metric === "revenue" ? (
          <>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {revenueChange === null
                ? "No sales yesterday"
                : (revenueChange > 0 ? "+" : "") +
                  revenueChange.toFixed(1) +
                  "% vs yesterday"}
            </p>
            <div className="mt-4 text-violet-600 dark:text-violet-300">
              <Sparkline data={chart7d} color="currentColor" />
            </div>
          </>
        ) : (
          <div className="flex items-end h-20 gap-1">
            {chart7d.map((day) => (
              <div
                key={day.date}
                className="flex-1 text-center text-xs font-semibold"
              >
                {day.orders}
                <div
                  className="bg-violet-600 dark:bg-violet-400 rounded-t-md mx-1"
                  style={{ height: (day.orders / maxOrders) * 48 }}
                />
              </div>
            ))}
          </div>
        )}
        <div className="flex justify-between mt-2 text-xs text-slate-600 dark:text-slate-300">
          {chart7d.map((d) => (
            <span
              key={d.date}
              className={metric === "orders" ? "flex-1 text-center" : ""}
            >
              {d.day}
              <span className="sr-only">
                {" "}
                {metric === "revenue" ? formatCurrency(d.revenue) : d.orders}
              </span>
            </span>
          ))}
        </div>
      </section>
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          href="/customers"
          label="Total Customers"
          value={totalCustomers.toLocaleString()}
          icon={Users}
          accent="blue"
        />
        <StatCard
          label="Pending Online"
          value={pendingCount}
          icon={Clock}
          accent="amber"
          href="/online-orders"
        />
        <StatCard
          label="Today's Orders"
          value={todayOrders}
          icon={ShoppingBag}
          accent="violet"
          href="/app/orders"
        />
        <StatCard
          href="/inventory"
          label="Low Stock Items"
          value={lowStockCount}
          icon={AlertTriangle}
          accent={lowStockCount > 0 ? "rose" : "green"}
        />
      </div>

      {/* ── Pending Storefront Orders ── */}
      {pendingStorefront.length > 0 && (
        <div className="bg-white shadow-sm ring-1 ring-slate-200/80 dark:ring-white/10 dark:bg-[#1C1C1E] rounded-2xl p-4">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Pending Online Orders
              </p>
            </div>
            <Link
              href="/online-orders"
              className="text-xs text-violet-700 dark:text-violet-300 font-medium flex items-center gap-0.5"
            >
              View all <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="mt-2">
            {pendingStorefront.map((o) => (
              <StorefrontOrderRow key={o.id} order={o} />
            ))}
          </div>
        </div>
      )}

      {/* ── Low Stock Alerts ── */}
      {lowStock.length > 0 && (
        <div className="bg-white shadow-sm ring-1 ring-slate-200/80 dark:ring-white/10 dark:bg-[#1C1C1E] rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Package className="w-4 h-4 text-rose-700 dark:text-rose-400" />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Low Stock Alerts
            </p>
          </div>
          <div className="mt-2">
            {lowStock.map((p) => (
              <LowStockRow key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* ── Recent Orders ── */}
      {recentOrders.length > 0 && (
        <div className="bg-white shadow-sm ring-1 ring-slate-200/80 dark:ring-white/10 dark:bg-[#1C1C1E] rounded-2xl p-4">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Recent Orders
            </p>
            <Link
              href="/app/orders"
              className="text-xs text-violet-700 dark:text-violet-300 font-medium flex items-center gap-0.5"
            >
              All orders <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="mt-2">
            {recentOrders.map((o) => (
              <OrderRow key={o.id} order={o} />
            ))}
          </div>
        </div>
      )}

      {/* ── All Good State ── */}
      {pendingStorefront.length === 0 &&
        lowStock.length === 0 &&
        recentOrders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">
              <UiSparkles
                aria-hidden="true"
                className="inline-block align-middle shrink-0"
                size="1em"
              />
            </p>
            <p className="text-slate-600 dark:text-slate-300 text-sm">
              Everything's running smoothly!
            </p>
          </div>
        )}
    </div>
  );
}
