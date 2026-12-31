"use client";

import { useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar,
} from "recharts";
import { formatCurrency } from "@/lib/utils/format";

const RANGES = [
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "6m", label: "6 months" },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-xl shadow-lg px-4 py-3 text-sm">
      <p className="text-gray-500 dark:text-gray-400 mb-1">{label}</p>
      <p className="font-bold text-gray-900 dark:text-white">{formatCurrency(payload[0].value)}</p>
      {payload[1] && <p className="text-gray-400 text-xs mt-0.5">{payload[1].value} orders</p>}
    </div>
  );
}

export default function DashboardCharts({ data7d, data30d, data6m }) {
  const [range, setRange] = useState("7d");

  const dataset = range === "7d" ? data7d : range === "30d" ? data30d : data6m;

  const totalRevenue = dataset.reduce((s, d) => s + d.revenue, 0);
  const totalOrders = dataset.reduce((s, d) => s + d.orders, 0);
  const avgOrder = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return (
    <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl border border-gray-200 dark:border-white/10 overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap gap-3 items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-100 dark:border-white/10">
        <div>
          <h2 className="font-semibold text-gray-900 dark:text-white">Revenue</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {formatCurrency(totalRevenue)} · {totalOrders} orders · avg {formatCurrency(avgOrder)}
          </p>
        </div>
        <div className="flex gap-1 p-1 bg-gray-100 dark:bg-white/5 rounded-xl">
          {RANGES.map((r) => (
            <button key={r.id} onClick={() => setRange(r.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                range === r.id
                  ? "bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white"
              }`}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="px-3 sm:px-6 py-5">
        {dataset.every(d => d.revenue === 0) ? (
          <div className="h-52 flex items-center justify-center text-slate-600 dark:text-slate-300 text-sm">
            No sales data yet for this period
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={dataset} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--chart-ink)" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="var(--chart-ink)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--chart-tick)" }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--chart-tick)" }}
                axisLine={false} tickLine={false}
                tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}
                width={40}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone" dataKey="revenue"
                stroke="var(--chart-ink)" strokeWidth={2}
                fill="url(#revenueGrad)"
                dot={false} activeDot={{ r: 4, fill: "var(--chart-ink)", stroke: "#fff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function TopProductsChart({ products }) {
  if (!products?.length) return null;
  return (
    <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl border border-gray-200 dark:border-white/10 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-white/10">
        <h2 className="font-semibold text-gray-900 dark:text-white">Top Products</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">By units sold this month</p>
      </div>
      <div className="px-3 sm:px-6 py-5">
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={products} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }}>
            <XAxis type="number" tick={{ fontSize: 11, fill: "var(--chart-tick)" }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} width={90} />
            <Tooltip
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-xl shadow-lg px-3 py-2 text-sm">
                    <p className="font-bold text-gray-900 dark:text-white">{payload[0].payload.name}</p>
                    <p className="text-gray-500">{payload[0].value} units · {formatCurrency(payload[0].payload.revenue)}</p>
                  </div>
                ) : null
              }
            />
            <Bar dataKey="qty" fill="var(--chart-ink)" radius={[0, 4, 4, 0]} maxBarSize={14} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
