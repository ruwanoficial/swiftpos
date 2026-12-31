"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { TrendingUp, TrendingDown, DollarSign, Receipt, Calendar, Download } from "lucide-react";
import { format, subMonths, startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";

const PRESETS = [
  { label: "This Month", from: () => format(startOfMonth(new Date()), "yyyy-MM-dd"), to: () => format(endOfMonth(new Date()), "yyyy-MM-dd") },
  { label: "Last Month", from: () => format(startOfMonth(subMonths(new Date(), 1)), "yyyy-MM-dd"), to: () => format(endOfMonth(subMonths(new Date(), 1)), "yyyy-MM-dd") },
  { label: "Last 3 Months", from: () => format(startOfMonth(subMonths(new Date(), 2)), "yyyy-MM-dd"), to: () => format(endOfMonth(new Date()), "yyyy-MM-dd") },
  { label: "Last 6 Months", from: () => format(startOfMonth(subMonths(new Date(), 5)), "yyyy-MM-dd"), to: () => format(endOfMonth(new Date()), "yyyy-MM-dd") },
  { label: "This Year", from: () => format(startOfYear(new Date()), "yyyy-MM-dd"), to: () => format(endOfYear(new Date()), "yyyy-MM-dd") },
];

const fmt = (n) => `Rs. ${Number(n ?? 0).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pct = (n) => `${Number(n ?? 0).toFixed(1)}%`;

const StatCard = ({ label, value, sub, color, icon: Icon, positive }) => (
  <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
    <div className="flex items-center justify-between mb-3">
      <span className="text-sm text-gray-500">{label}</span>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center`} style={{ backgroundColor: color + "20" }}>
        <Icon size={18} style={{ color }} />
      </div>
    </div>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
    {sub && (
      <p className={`text-xs mt-1 ${positive === true ? "text-emerald-600" : positive === false ? "text-red-500" : "text-gray-400"}`}>
        {sub}
      </p>
    )}
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-3 text-sm">
      <p className="font-semibold text-gray-700 mb-2">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {fmt(p.value)}
        </p>
      ))}
    </div>
  );
};

export default function ProfitLossClient({ categories }) {
  const today = new Date();
  const [from, setFrom] = useState(format(startOfMonth(today), "yyyy-MM-dd"));
  const [to, setTo] = useState(format(endOfMonth(today), "yyyy-MM-dd"));
  const [activePreset, setActivePreset] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const [loadError,setLoadError]=useState("");
  const latest=useRef(0);
  const loadData = useCallback(async (f, t) => {
    const id=++latest.current;setLoadError("");setData(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/reports/profit-loss?from=${f}&to=${t}`);
      const json = await res.json();
      if(id!==latest.current)return;
      if(!res.ok||json.error)throw Error(json.error||"Report unavailable");
      setData(json);
    } catch (e) {
      if(id===latest.current)setLoadError(e.message);
    } finally {
      if(id===latest.current)setLoading(false);
    }
  }, []);

  const applyPreset = (idx) => {
    setActivePreset(idx);
    const f = PRESETS[idx].from();
    const t = PRESETS[idx].to();
    setFrom(f);
    setTo(t);
    loadData(f, t);
  };

  const handleCustomApply = () => {
    setActivePreset(-1);
    loadData(from, to);
  };

  // Load on mount with default preset
  useEffect(() => { loadData(from, to); }, [loadData]);

  const exportCSV = () => {
    if (!data) return;
    const { summary, monthlyChart, expenseCategories } = data;
    const rows = [
      ["Profit & Loss Statement"],
      ["Period", `${from} to ${to}`],
      [""],
      ["Summary"],
      ["Total Revenue", summary.totalRevenue],
      ["Total Expenses", summary.totalExpenses],
      ["Net Profit", summary.netProfit],
      ["Profit Margin %", summary.profitMargin],
      ["Tax Collected", summary.totalTax],
      ["Discounts Given", summary.totalDiscount],
      ["Total Orders", summary.orderCount],
      ["Total Expense Entries", summary.expenseCount],
      [""],
      ["Monthly Breakdown"],
      ["Month", "Revenue", "Expenses", "Net"],
      ...(monthlyChart ?? []).map(m => [m.month, m.revenue, m.expenses, m.net]),
      [""],
      ["Expenses by Category"],
      ["Category", "Amount"],
      ...(expenseCategories ?? []).map(c => [c.name, c.amount]),
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `pl_${from}_${to}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const { summary, monthlyChart, expenseCategories } = data ?? {};
  const netPositive = (summary?.netProfit ?? 0) >= 0;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profit & Loss</h1>
          <p className="text-sm text-gray-500 mt-0.5">Income vs expenses over time</p>
        </div>
        <button
          onClick={exportCSV}
          disabled={!data}
          className="flex items-center gap-2 px-4 py-2 text-sm bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 transition-colors"
        >
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Date Range */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-wrap gap-2 mb-4">
          {PRESETS.map((p, i) => (
            <button
              key={p.label}
              onClick={() => applyPreset(i)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activePreset === i
                  ? "bg-violet-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar size={15} className="text-gray-400" />
            <input
              type="date"
              value={from}
              onChange={e => { setFrom(e.target.value); setActivePreset(-1); }}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
          </div>
          <span className="text-gray-400 text-sm">to</span>
          <input
            type="date"
            value={to}
            onChange={e => { setTo(e.target.value); setActivePreset(-1); }}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
          />
          <button
            onClick={handleCustomApply}
            className="px-4 py-1.5 bg-violet-600 text-white text-sm rounded-lg hover:bg-violet-700 transition-colors"
          >
            Apply
          </button>
        </div>
      </div>

      {loadError&&<p role="alert" className="text-rose-500">{loadError}</p>}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
        </div>
      ) : data ? (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Revenue" value={fmt(summary.totalRevenue)} sub={`${summary.orderCount} orders`} color="#10B981" icon={DollarSign} />
            <StatCard label="Total Expenses" value={fmt(summary.totalExpenses)} sub={`${summary.expenseCount} entries`} color="#EF4444" icon={Receipt} />
            <StatCard
              label="Net Profit"
              value={fmt(summary.netProfit)}
              sub={netPositive ? "Profitable period" : "Loss period"}
              color={netPositive ? "#10B981" : "#EF4444"}
              icon={netPositive ? TrendingUp : TrendingDown}
              positive={netPositive}
            />
            <StatCard
              label="Profit Margin"
              value={pct(summary.profitMargin)}
              sub={summary.profitMargin >= 20 ? "Healthy margin" : summary.profitMargin >= 0 ? "Low margin" : "Negative margin"}
              color="#193fb9"
              icon={TrendingUp}
              positive={summary.profitMargin >= 20 ? true : summary.profitMargin >= 0 ? null : false}
            />
          </div>

          {/* Secondary stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <p className="text-xs text-gray-500 mb-1">Tax Collected (est.)</p>
              <p className="text-lg font-bold text-gray-800">{fmt(summary.totalTax)}</p>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <p className="text-xs text-gray-500 mb-1">Total Discounts Given</p>
              <p className="text-lg font-bold text-gray-800">{fmt(summary.totalDiscount)}</p>
            </div>
          </div>

          {/* Monthly Chart */}
          {(monthlyChart?.length ?? 0) > 0 && (
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h2 className="text-base font-semibold text-gray-800 mb-4">Revenue vs Expenses</h2>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={monthlyChart} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="plRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="plExpenses" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="plNet" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-ink)" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="var(--chart-ink)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `Rs.${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#10B981" strokeWidth={2} fill="url(#plRevenue)" />
                  <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#EF4444" strokeWidth={2} fill="url(#plExpenses)" />
                  <Area type="monotone" dataKey="net" name="Net" stroke="var(--chart-ink)" strokeWidth={2} fill="url(#plNet)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Expense Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie */}
            {(expenseCategories?.length ?? 0) > 0 && (
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <h2 className="text-base font-semibold text-gray-800 mb-4">Expense Breakdown</h2>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={expenseCategories}
                      dataKey="amount"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      paddingAngle={2}
                    >
                      {expenseCategories.map((c, i) => (
                        <Cell key={c.name} fill={c.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => fmt(v)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Bar */}
            {(expenseCategories?.length ?? 0) > 0 && (
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <h2 className="text-base font-semibold text-gray-800 mb-4">Expenses by Category</h2>
                <div className="space-y-2.5">
                  {expenseCategories.map((c) => {
                    const pctOfTotal = summary.totalExpenses > 0 ? (c.amount / summary.totalExpenses) * 100 : 0;
                    return (
                      <div key={c.name}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-600 font-medium">{c.name}</span>
                          <span className="text-gray-500">{fmt(c.amount)} ({pctOfTotal.toFixed(1)}%)</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${pctOfTotal}%`, backgroundColor: c.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* P&L Statement Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-5 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-800">P&L Statement</h2>
              <p className="text-xs text-gray-400 mt-0.5">{from} — {to}</p>
            </div>
            <div className="divide-y divide-gray-50">
              {/* Revenue Section */}
              <div className="px-5 py-3 bg-emerald-50/50">
                <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">Income</p>
              </div>
              <div className="px-5 py-3 flex justify-between text-sm">
                <span className="text-gray-600">Sales before discounts</span>
                <span className="font-medium">{fmt(summary.totalRevenue+summary.totalDiscount)}</span>
              </div>
              <div className="px-5 py-3 flex justify-between text-sm">
                <span className="text-gray-600">Less: Discounts & Coupons</span>
                <span className="font-medium text-red-500">− {fmt(summary.totalDiscount)}</span>
              </div>
              <div className="px-5 py-3 flex justify-between text-sm font-semibold bg-gray-50">
                <span>Net Revenue</span>
                <span className="text-emerald-600">{fmt(summary.totalRevenue)}</span>
              </div>

              {/* Expenses Section */}
              <div className="px-5 py-3 bg-red-50/50 mt-1">
                <p className="text-xs font-semibold text-red-600 uppercase tracking-wide">Expenses</p>
              </div>
              {(expenseCategories ?? []).map((c) => (
                <div key={c.name} className="px-5 py-3 flex justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: c.color }} />
                    {c.name}
                  </span>
                  <span className="font-medium">− {fmt(c.amount)}</span>
                </div>
              ))}
              <div className="px-5 py-3 flex justify-between text-sm font-semibold bg-gray-50">
                <span>Total Expenses</span>
                <span className="text-red-500">− {fmt(summary.totalExpenses)}</span>
              </div>

              {/* Net Profit */}
              <div className={`px-5 py-4 flex justify-between text-base font-bold ${netPositive ? "bg-emerald-50" : "bg-red-50"}`}>
                <span className={netPositive ? "text-emerald-700" : "text-red-600"}>
                  {netPositive ? "Net Profit" : "Net Loss"}
                </span>
                <span className={netPositive ? "text-emerald-700" : "text-red-600"}>
                  {fmt(Math.abs(summary.netProfit))}
                </span>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
          Select a date range and click Apply
        </div>
      )}
    </div>
  );
}
