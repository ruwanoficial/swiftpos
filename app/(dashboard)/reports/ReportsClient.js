"use client";

import { useState, useEffect, useCallback } from "react";
import { formatCurrency } from "@/lib/utils/format";
import { format, subDays, startOfMonth, endOfMonth, subMonths } from "date-fns";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  BarChart2, Package, Users, FileText, Download,
  TrendingUp, TrendingDown, ShoppingBag, AlertTriangle,
  Calendar, RefreshCw,
} from "lucide-react";

// ── Date range presets ────────────────────────────────────────────────────────
const PRESETS = [
  { label: "Today",       from: () => format(new Date(), "yyyy-MM-dd"),      to: () => format(new Date(), "yyyy-MM-dd") },
  { label: "Yesterday",   from: () => format(subDays(new Date(), 1), "yyyy-MM-dd"), to: () => format(subDays(new Date(), 1), "yyyy-MM-dd") },
  { label: "Last 7 days", from: () => format(subDays(new Date(), 6), "yyyy-MM-dd"), to: () => format(new Date(), "yyyy-MM-dd") },
  { label: "Last 30 days",from: () => format(subDays(new Date(), 29), "yyyy-MM-dd"),to: () => format(new Date(), "yyyy-MM-dd") },
  { label: "This month",  from: () => format(startOfMonth(new Date()), "yyyy-MM-dd"), to: () => format(new Date(), "yyyy-MM-dd") },
  { label: "Last month",  from: () => format(startOfMonth(subMonths(new Date(), 1)), "yyyy-MM-dd"), to: () => format(endOfMonth(subMonths(new Date(), 1)), "yyyy-MM-dd") },
  { label: "Last 90 days",from: () => format(subDays(new Date(), 89), "yyyy-MM-dd"), to: () => format(new Date(), "yyyy-MM-dd") },
];

const PIE_COLORS = ["#7C3AED","#06B6D4","#10B981","#F59E0B","#EF4444","#8B5CF6","#3B82F6","#EC4899"];

const TABS = [
  { id: "sales",     label: "Sales",     icon: BarChart2 },
  { id: "inventory", label: "Inventory", icon: Package },
  { id: "customers", label: "Customers", icon: Users },
  { id: "tax",       label: "Tax",       icon: FileText },
];

function StatCard({ label, value, sub, icon: Icon, color = "violet", trend }) {
  const colors = {
    violet: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
    green:  "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400",
    amber:  "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    red:    "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
    blue:   "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  };
  return (
    <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl p-5 flex items-start gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colors[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5 truncate">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function SectionCard({ title, children, action }) {
  return (
    <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-white/10">
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

export default function ReportsClient() {
  const [tab, setTab] = useState("sales");
  const [preset, setPreset] = useState("Last 30 days");
  const [from, setFrom] = useState(format(subDays(new Date(), 29), "yyyy-MM-dd"));
  const [to, setTo] = useState(format(new Date(), "yyyy-MM-dd"));
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [dataTab, setDataTab] = useState(null); // tracks which tab the current data belongs to

  function applyPreset(p) {
    setPreset(p.label);
    setFrom(p.from());
    setTo(p.to());
  }

  const fetchData = useCallback(async () => {
    setLoading(true);
    setData(null);
    setDataTab(null);
    try {
      const params = new URLSearchParams({ from, to });
      const endpoint = tab === "inventory"
        ? "/api/reports/inventory"
        : tab === "customers"
        ? `/api/reports/customers?${params}`
        : `/api/reports/sales?${params}`;
      const res = await fetch(endpoint);
      if (!res.ok) return;
      const json = await res.json();
      if (json.error) return;
      setData(json);
      setDataTab(tab);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [tab, from, to]);

  useEffect(() => { fetchData(); }, [fetchData]);

  function exportCSV(rows, filename) {
    if (!rows?.length) return;
    const keys = Object.keys(rows[0]);
    const csv = [keys.join(","), ...rows.map(r => keys.map(k => JSON.stringify(r[k] ?? "")).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  const needsDateRange = tab !== "inventory";

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1C1C1E] shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Reports</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Business intelligence for your shop</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={fetchData} disabled={loading}
              className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 disabled:opacity-40 transition-colors">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-4 overflow-x-auto">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors shrink-0 ${
                tab === t.id
                  ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10"
              }`}>
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Date range — not shown for inventory */}
        {needsDateRange && (
          <div className="flex flex-wrap gap-2 items-center">
            <div className="flex gap-1 flex-wrap">
              {PRESETS.map(p => (
                <button key={p.label} onClick={() => applyPreset(p)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    preset === p.label
                      ? "bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-400"
                      : "bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/20"
                  }`}>
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <input type="date" value={from} onChange={e => { setFrom(e.target.value); setPreset("Custom"); }}
                className="h-8 px-2 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-900" />
              <span className="text-gray-400 text-xs">to</span>
              <input type="date" value={to} onChange={e => { setTo(e.target.value); setPreset("Custom"); }}
                className="h-8 px-2 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-900" />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-4 border-violet-200 border-t-violet-600 animate-spin" />
          </div>
        )}

        {!loading && data && dataTab === "sales"     && tab === "sales"     && <SalesTab data={data} from={from} to={to} exportCSV={exportCSV} />}
        {!loading && data && dataTab === "inventory"  && tab === "inventory"  && <InventoryTab data={data} exportCSV={exportCSV} />}
        {!loading && data && dataTab === "customers"  && tab === "customers"  && <CustomersTab data={data} exportCSV={exportCSV} />}
        {!loading && data && dataTab === "tax"        && tab === "tax"        && <TaxTab data={data} from={from} to={to} />}
      </div>
    </div>
  );
}

// ── Sales Tab ─────────────────────────────────────────────────────────────────

function SalesTab({ data, from, to, exportCSV }) {
  const { summary, revenueChart, topProducts, byCategory, byMethod, orders } = data;

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard label="Total Revenue" value={formatCurrency(summary.totalRevenue)} icon={TrendingUp} color="violet" />
        <StatCard label="Orders" value={summary.totalOrders.toLocaleString()} icon={ShoppingBag} color="blue" />
        <StatCard label="Avg Order" value={formatCurrency(summary.avgOrderValue)} icon={BarChart2} color="green" />
        <StatCard label="Items Sold" value={summary.totalItemsSold.toLocaleString()} icon={Package} color="amber" />
        <StatCard label="Gross Profit" value={formatCurrency(summary.totalProfit)} sub="revenue − cost" icon={TrendingUp} color="green" />
        <StatCard label="Discounts Given" value={formatCurrency(summary.totalDiscounts)} icon={TrendingDown} color="red" />
      </div>

      {/* Revenue chart */}
      <SectionCard title="Revenue Over Time">
        {revenueChart.length === 0 ? (
          <div className="flex items-center justify-center py-16 text-gray-400 text-sm">No sales in this period</div>
        ) : (
          <div className="p-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChart} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => format(new Date(d + "T00:00:00"), "MMM d")} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `Rs.${(v/1000).toFixed(0)}k`} width={55} />
                <Tooltip formatter={(v, n) => n === "revenue" ? [formatCurrency(v), "Revenue"] : [v, "Orders"]}
                  labelFormatter={l => format(new Date(l + "T00:00:00"), "MMM d, yyyy")} />
                <Area type="monotone" dataKey="revenue" stroke="#7C3AED" strokeWidth={2} fill="url(#revenueGrad)" />
                <Area type="monotone" dataKey="orders" stroke="#06B6D4" strokeWidth={1.5} fill="none" strokeDasharray="4 2" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top products */}
        <SectionCard title="Top Products by Revenue"
          action={
            <button onClick={() => exportCSV(topProducts, "top-products.csv")}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors">
              <Download className="w-3 h-3" /> CSV
            </button>
          }>
          {topProducts.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400">No sales data</div>
          ) : (
            <div className="p-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts.slice(0, 8)} layout="vertical" margin={{ left: 0, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={v => `Rs.${(v/1000).toFixed(0)}k`} />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 10 }} />
                  <Tooltip formatter={v => formatCurrency(v)} />
                  <Bar dataKey="revenue" fill="#7C3AED" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </SectionCard>

        {/* Sales by category */}
        <SectionCard title="Sales by Category">
          {byCategory.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400">No sales data</div>
          ) : (
            <div className="p-4 h-64 flex items-center">
              <ResponsiveContainer width="50%" height="100%">
                <PieChart>
                  <Pie data={byCategory} dataKey="revenue" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={80} strokeWidth={2}>
                    {byCategory.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={v => formatCurrency(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2 pl-2">
                {byCategory.slice(0, 6).map((c, i) => (
                  <div key={c.name} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-xs text-gray-700 dark:text-gray-300 truncate flex-1">{c.name}</span>
                    <span className="text-xs font-medium text-gray-900 dark:text-white shrink-0">{formatCurrency(c.revenue)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </SectionCard>
      </div>

      {/* Payment methods */}
      {byMethod.length > 0 && (
        <SectionCard title="Sales by Payment Method">
          <div className="divide-y divide-gray-50 dark:divide-white/5">
            {byMethod.map(m => {
              const total = byMethod.reduce((s, x) => s + x.total, 0);
              const pct = total > 0 ? (m.total / total) * 100 : 0;
              return (
                <div key={m.method} className="px-5 py-3 flex items-center gap-4">
                  <p className="text-sm font-medium text-gray-900 dark:text-white capitalize w-28">{m.method.replace("_", " ")}</p>
                  <div className="flex-1 bg-gray-100 dark:bg-white/10 rounded-full h-2 overflow-hidden">
                    <div className="h-2 rounded-full bg-violet-500" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white w-28 text-right">{formatCurrency(m.total)}</p>
                  <p className="text-xs text-gray-400 w-12 text-right">{m.count} orders</p>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {/* Orders table */}
      <SectionCard title={`Recent Orders (${orders?.length ?? 0})`}
        action={
          <button onClick={() => exportCSV(orders?.map(o => ({
            order_number: o.order_number, date: o.completed_at?.slice(0,10),
            customer: o.customers?.full_name ?? "Walk-in", payment: o.payment_method, total: o.total,
          })), "orders-export.csv")}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors">
            <Download className="w-3 h-3" /> Export CSV
          </button>
        }>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
                {["Order #", "Date", "Customer", "Payment", "Total"].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-white/5">
              {orders?.slice(0, 50).map(o => (
                <tr key={o.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-gray-900 dark:text-white">{o.order_number}</td>
                  <td className="px-5 py-3 text-xs text-gray-500 dark:text-gray-400">{format(new Date(o.completed_at), "MMM d, HH:mm")}</td>
                  <td className="px-5 py-3 text-sm text-gray-700 dark:text-gray-300">{o.customers?.full_name ?? "Walk-in"}</td>
                  <td className="px-5 py-3 text-xs text-gray-500 dark:text-gray-400 capitalize">{o.payment_method?.replace("_", " ")}</td>
                  <td className="px-5 py-3 font-semibold text-gray-900 dark:text-white">{formatCurrency(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

// ── Inventory Tab ─────────────────────────────────────────────────────────────

function InventoryTab({ data, exportCSV }) {
  const { summary, products, byCategory } = data;
  const [filter, setFilter] = useState("all");

  const filtered = products?.filter(p => {
    if (filter === "low") return p.status === "low";
    if (filter === "out") return p.status === "out";
    if (filter === "dead") return p.isDead;
    return true;
  }) ?? [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard label="Stock Cost Value" value={formatCurrency(summary.totalValue)} icon={Package} color="violet" />
        <StatCard label="Stock Retail Value" value={formatCurrency(summary.totalRetailValue)} icon={TrendingUp} color="green" />
        <StatCard label="Total Products" value={summary.totalProducts} icon={Package} color="blue" />
        <StatCard label="Low Stock" value={summary.lowStockCount} icon={AlertTriangle} color="amber" />
        <StatCard label="Out of Stock" value={summary.outOfStockCount} icon={AlertTriangle} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Value by category */}
        <SectionCard title="Stock Value by Category">
          <div className="divide-y divide-gray-50 dark:divide-white/5">
            {byCategory?.slice(0, 8).map(c => {
              const max = byCategory[0]?.value || 1;
              return (
                <div key={c.name} className="px-5 py-3 flex items-center gap-4">
                  <p className="text-sm text-gray-700 dark:text-gray-300 w-32 truncate">{c.name}</p>
                  <div className="flex-1 bg-gray-100 dark:bg-white/10 rounded-full h-2 overflow-hidden">
                    <div className="h-2 rounded-full bg-violet-500" style={{ width: `${(c.value / max) * 100}%` }} />
                  </div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white w-24 text-right">{formatCurrency(c.value)}</p>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* Dead stock callout */}
        <SectionCard title="Stock Health">
          <div className="p-5 space-y-3">
            {[
              { label: "In Stock (OK)", count: products?.filter(p => p.status === "ok").length ?? 0, color: "bg-green-500" },
              { label: "Low Stock", count: summary.lowStockCount, color: "bg-amber-500" },
              { label: "Out of Stock", count: summary.outOfStockCount, color: "bg-red-500" },
              { label: "Dead Stock (no sales 30d)", count: summary.deadStockCount, color: "bg-gray-400" },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full shrink-0 ${s.color}`} />
                <p className="text-sm text-gray-700 dark:text-gray-300 flex-1">{s.label}</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{s.count}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Product table */}
      <SectionCard title="All Products"
        action={
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {[["all","All"],["low","Low"],["out","Out"],["dead","Dead"]].map(([v, l]) => (
                <button key={v} onClick={() => setFilter(v)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                    filter === v ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900" : "bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400"
                  }`}>{l}</button>
              ))}
            </div>
            <button onClick={() => exportCSV(filtered.map(p => ({
              name: p.name, sku: p.sku, category: p.categories?.name,
              stock: p.stock_quantity, unit: p.unit, cost: p.cost_price,
              stockValue: p.stockValue, status: p.status,
            })), "inventory-report.csv")}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white">
              <Download className="w-3 h-3" /> CSV
            </button>
          </div>
        }>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
                {["Product","Category","Stock","Cost","Stock Value","Status"].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-white/5">
              {filtered.slice(0, 80).map(p => (
                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <td className="px-5 py-3">
                    <p className="font-medium text-gray-900 dark:text-white">{p.name}</p>
                    {p.sku && <p className="text-xs text-gray-400 font-mono">{p.sku}</p>}
                  </td>
                  <td className="px-5 py-3 text-gray-500 dark:text-gray-400 text-xs">{p.categories?.name ?? "—"}</td>
                  <td className="px-5 py-3 font-semibold text-gray-900 dark:text-white">{p.stock_quantity} <span className="text-xs font-normal text-gray-400">{p.unit}</span></td>
                  <td className="px-5 py-3 text-gray-500 dark:text-gray-400">{formatCurrency(p.cost_price)}</td>
                  <td className="px-5 py-3 font-semibold text-gray-900 dark:text-white">{formatCurrency(p.stockValue)}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-full ${
                      p.isDead ? "bg-gray-100 text-gray-500 dark:bg-white/10" :
                      p.status === "out" ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400" :
                      p.status === "low" ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400" :
                      "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400"
                    }`}>
                      {p.isDead ? "Dead stock" : p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

// ── Customers Tab ─────────────────────────────────────────────────────────────

function CustomersTab({ data, exportCSV }) {
  const { summary, topCustomers, newCustomersChart } = data ?? {};
  if (!summary) return (
    <div className="py-16 text-center text-gray-400 dark:text-gray-600 text-sm">
      No customer data available for this period.
    </div>
  );

  const TIER_COLORS = { bronze: "#B45309", silver: "#6B7280", gold: "#D97706" };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard label="Total Customers" value={summary.totalCustomers.toLocaleString()} icon={Users} color="violet" />
        <StatCard label="New This Period" value={summary.newInPeriod} icon={Users} color="green" />
        <StatCard label="Active Buyers" value={summary.uniqueActiveCustomers} icon={Users} color="blue" />
        <StatCard label="Tracked Revenue" value={formatCurrency(summary.trackedRevenue)} sub="named customers" icon={TrendingUp} color="violet" />
        <StatCard label="Walk-in Revenue" value={formatCurrency(summary.walkinRevenue)} sub="no customer" icon={ShoppingBag} color="amber" />
      </div>

      {/* New customers chart */}
      {newCustomersChart.length > 0 && (
        <SectionCard title="New Customers Over Time">
          <div className="p-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={newCustomersChart} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => format(new Date(d + "T00:00:00"), "MMM d")} />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <Tooltip labelFormatter={l => format(new Date(l + "T00:00:00"), "MMM d, yyyy")} />
                <Bar dataKey="count" name="New customers" fill="#7C3AED" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      )}

      {/* Top customers */}
      <SectionCard title="Top Customers by Spend"
        action={
          <button onClick={() => exportCSV(topCustomers.map(c => ({
            name: c.name, phone: c.phone, orders: c.orders, totalSpent: c.totalSpent, avgOrder: c.avgOrder, tier: c.tier, points: c.points,
          })), "top-customers.csv")}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white">
            <Download className="w-3 h-3" /> CSV
          </button>
        }>
        {topCustomers.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400">No customer data for this period</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
                  {["#","Customer","Orders","Avg Order","Points","Tier","Total Spend"].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                {topCustomers.map((c, i) => (
                  <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-5 py-3 text-xs text-gray-400">{i + 1}</td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-gray-900 dark:text-white">{c.name}</p>
                      {c.phone && <p className="text-xs text-gray-400">{c.phone}</p>}
                    </td>
                    <td className="px-5 py-3 text-gray-700 dark:text-gray-300">{c.orders}</td>
                    <td className="px-5 py-3 text-gray-700 dark:text-gray-300">{formatCurrency(c.avgOrder)}</td>
                    <td className="px-5 py-3 text-yellow-600 font-medium">{c.points} pts</td>
                    <td className="px-5 py-3">
                      <span className="text-xs font-bold capitalize" style={{ color: TIER_COLORS[c.tier] ?? "#999" }}>
                        {c.tier}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-bold text-gray-900 dark:text-white">{formatCurrency(c.totalSpent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

// ── Tax Tab ───────────────────────────────────────────────────────────────────

function TaxTab({ data, from, to }) {
  if (!data?.summary) return null;
  const { summary, orders } = data;

  // For Sri Lanka: NBT 2%, VAT 18% on applicable sales (simplified)
  const taxableRevenue = summary.totalRevenue;
  const nbt = taxableRevenue * 0.02;
  const vat = taxableRevenue * 0.18;

  return (
    <div className="space-y-6">
      <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-2xl px-5 py-4">
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-400 mb-1">Disclaimer</p>
        <p className="text-xs text-amber-700 dark:text-amber-500">
          These figures are estimates based on your recorded sales. Consult your accountant for official tax filings.
          VAT and NBT registration thresholds apply.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total Taxable Revenue" value={formatCurrency(taxableRevenue)} icon={FileText} color="violet" />
        <StatCard label="Estimated NBT (2%)" value={formatCurrency(nbt)} sub="Nation Building Tax" icon={FileText} color="amber" />
        <StatCard label="Estimated VAT (18%)" value={formatCurrency(vat)} sub="Value Added Tax" icon={FileText} color="red" />
      </div>

      <SectionCard title={`Tax Summary — ${from} to ${to}`}>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[
              ["Period", `${from} → ${to}`],
              ["Total Orders", summary.totalOrders],
              ["Gross Revenue", formatCurrency(summary.totalRevenue)],
              ["Discounts Applied", formatCurrency(summary.totalDiscounts)],
              ["Net Revenue", formatCurrency(summary.totalRevenue - summary.totalDiscounts)],
              ["Estimated NBT (2%)", formatCurrency(nbt)],
              ["Estimated VAT (18%)", formatCurrency(vat)],
              ["Total Tax Liability", formatCurrency(nbt + vat)],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between border-b border-gray-100 dark:border-white/5 pb-2">
                <span className="text-gray-500 dark:text-gray-400">{label}</span>
                <span className="font-semibold text-gray-900 dark:text-white">{value}</span>
              </div>
            ))}
          </div>

          <button onClick={() => {
            const lines = [
              `Tax Report — ${from} to ${to}`,
              `Generated: ${new Date().toLocaleString()}`,
              "",
              `Total Orders: ${summary.totalOrders}`,
              `Gross Revenue: ${formatCurrency(summary.totalRevenue)}`,
              `Discounts: ${formatCurrency(summary.totalDiscounts)}`,
              `Net Revenue: ${formatCurrency(summary.totalRevenue - summary.totalDiscounts)}`,
              `Est. NBT (2%): ${formatCurrency(nbt)}`,
              `Est. VAT (18%): ${formatCurrency(vat)}`,
              `Total Tax: ${formatCurrency(nbt + vat)}`,
            ];
            const blob = new Blob([lines.join("\n")], { type: "text/plain" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = `tax-report-${from}-${to}.txt`; a.click();
            URL.revokeObjectURL(url);
          }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl text-sm font-semibold hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors">
            <Download className="w-4 h-4" />
            Download Tax Summary
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
