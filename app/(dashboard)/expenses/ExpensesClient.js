"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils/format";
import { format, subDays } from "date-fns";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { Plus, Pencil, Trash2, X, TrendingDown, TrendingUp, DollarSign, Filter, Download } from "lucide-react";

const EMPTY = {
  description: "", amount: "", category_id: "", expense_date: format(new Date(), "yyyy-MM-dd"),
  notes: "", is_recurring: false, recur_interval: "monthly",
};

export default function ExpensesClient({ expenses: initial, categories, revenueData }) {
  const router = useRouter();
  const [expenses, setExpenses] = useState(initial);
  const [tab, setTab] = useState("list"); // list | cashflow
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [filterCat, setFilterCat] = useState("all");
  const [isPending, startTransition] = useTransition();

  // ── Computed ──────────────────────────────────────────────────────────────
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const thisMonthExpenses = expenses
    .filter(e => e.expense_date >= format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), "yyyy-MM-dd"))
    .reduce((s, e) => s + Number(e.amount), 0);
  const totalRevenue30d = revenueData.reduce((s, o) => s + Number(o.total), 0);

  // Expenses by category for pie
  const byCat = useMemo(() => {
    const m = {};
    for (const e of expenses) {
      const k = e.expense_categories?.name ?? e.category_name ?? "Other";
      if (!m[k]) m[k] = { name: k, value: 0, color: e.expense_categories?.color ?? "#6B7280" };
      m[k].value += Number(e.amount);
    }
    return Object.values(m).sort((a, b) => b.value - a.value);
  }, [expenses]);

  // Daily chart (last 30d)
  const dailyChart = useMemo(() => {
    const days = Array.from({ length: 30 }, (_, i) => {
      const d = format(subDays(new Date(), 29 - i), "yyyy-MM-dd");
      return { date: d, label: format(new Date(d + "T00:00"), "MMM d"), expenses: 0, revenue: 0 };
    });
    for (const e of expenses) {
      const d = days.find(x => x.date === e.expense_date);
      if (d) d.expenses += Number(e.amount);
    }
    for (const o of revenueData) {
      const day = o.completed_at?.slice(0, 10);
      const d = days.find(x => x.date === day);
      if (d) d.revenue += Number(o.total);
    }
    return days;
  }, [expenses, revenueData]);

  const filtered = filterCat === "all"
    ? expenses
    : expenses.filter(e => e.category_id === filterCat);

  function openAdd() { setForm(EMPTY); setError(null); setModal("add"); }
  function openEdit(e) {
    setForm({
      description: e.description, amount: String(e.amount),
      category_id: e.category_id ?? "", expense_date: e.expense_date,
      notes: e.notes ?? "", is_recurring: e.is_recurring ?? false,
      recur_interval: e.recur_interval ?? "monthly",
    });
    setError(null);
    setModal(e);
  }

  async function handleSave(ev) {
    ev.preventDefault();
    if (!form.description.trim()) { setError("Description is required"); return; }
    if (!form.amount || isNaN(parseFloat(form.amount))) { setError("Amount is required"); return; }
    setSaving(true); setError(null);

    const cat = categories.find(c => c.id === form.category_id);
    const body = {
      description: form.description.trim(),
      amount: parseFloat(form.amount),
      category_id: form.category_id || null,
      category_name: cat?.name ?? null,
      expense_date: form.expense_date,
      notes: form.notes.trim() || null,
      is_recurring: form.is_recurring,
      recur_interval: form.is_recurring ? form.recur_interval : null,
    };

    try {
      const isEdit = modal !== "add";
      const res = await fetch(isEdit ? `/api/expenses/${modal.id}` : "/api/expenses", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      setModal(null);
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(e) {
    if (!confirm(`Delete expense "${e.description}"?`)) return;
    await fetch(`/api/expenses/${e.id}`, { method: "DELETE" });
    startTransition(() => router.refresh());
  }

  function exportCSV() {
    const rows = expenses.map(e => ({
      date: e.expense_date,
      description: e.description,
      category: e.expense_categories?.name ?? e.category_name ?? "",
      amount: e.amount,
      notes: e.notes ?? "",
    }));
    const keys = Object.keys(rows[0]);
    const csv = [keys.join(","), ...rows.map(r => keys.map(k => JSON.stringify(r[k] ?? "")).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "expenses.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  const f = form;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1C1C1E] shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Expenses</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Track costs and compare with revenue</p>
          </div>
          <div className="flex gap-2">
            <button onClick={exportCSV}
              className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
              <Download className="w-3.5 h-3.5" /> Export
            </button>
            <button onClick={openAdd}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors">
              <Plus className="w-4 h-4" /> Add Expense
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {[
            { label: "Total Expenses", value: formatCurrency(totalExpenses), icon: TrendingDown, color: "text-red-600", bg: "bg-red-50 dark:bg-red-500/10" },
            { label: "This Month", value: formatCurrency(thisMonthExpenses), icon: TrendingDown, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-500/10" },
            { label: "Revenue (30d)", value: formatCurrency(totalRevenue30d), icon: TrendingUp, color: "text-green-600", bg: "bg-green-50 dark:bg-green-500/10" },
            { label: "Net (30d)", value: formatCurrency(totalRevenue30d - thisMonthExpenses), icon: DollarSign,
              color: totalRevenue30d - thisMonthExpenses >= 0 ? "text-green-600" : "text-red-600",
              bg: totalRevenue30d - thisMonthExpenses >= 0 ? "bg-green-50 dark:bg-green-500/10" : "bg-red-50 dark:bg-red-500/10" },
          ].map(s => (
            <div key={s.label} className="bg-gray-50 dark:bg-white/5 rounded-xl p-3 flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${s.bg}`}>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
                <p className={`text-sm font-bold mt-0.5 ${s.color}`}>{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1">
          {[["list","Expense List"],["cashflow","Cash Flow"]].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                tab === id ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                           : "text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10"
              }`}>{label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {tab === "cashflow" ? (
          <>
            {/* Revenue vs Expenses chart */}
            <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-4">Revenue vs Expenses — Last 30 Days</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyChart} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="label" tick={{ fontSize: 9 }} interval={4} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `Rs.${(v/1000).toFixed(0)}k`} width={50} />
                    <Tooltip formatter={v => formatCurrency(v)} />
                    <Bar dataKey="revenue" name="Revenue" fill="#10B981" radius={[3,3,0,0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#EF4444" radius={[3,3,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Breakdown by category */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-4">Expenses by Category</h3>
                {byCat.length === 0 ? (
                  <p className="text-center text-sm text-gray-400 py-8">No expenses recorded</p>
                ) : (
                  <div className="flex items-center gap-4">
                    <div className="w-36 h-36 shrink-0">
                      <PieChart width={144} height={144}>
                        <Pie data={byCat} dataKey="value" cx="50%" cy="50%" innerRadius={38} outerRadius={58} strokeWidth={2}>
                          {byCat.map((c, i) => <Cell key={i} fill={c.color} />)}
                        </Pie>
                        <Tooltip formatter={v => formatCurrency(v)} />
                      </PieChart>
                    </div>
                    <div className="flex-1 space-y-2">
                      {byCat.map(c => (
                        <div key={c.name} className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                          <span className="text-xs text-gray-700 dark:text-gray-300 flex-1 truncate">{c.name}</span>
                          <span className="text-xs font-semibold text-gray-900 dark:text-white">{formatCurrency(c.value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Summary */}
              <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-4">30-Day Summary</h3>
                <div className="space-y-3">
                  {[
                    { label: "Total Revenue", value: totalRevenue30d, color: "text-green-600" },
                    { label: "Total Expenses", value: thisMonthExpenses, color: "text-red-500" },
                    { label: "Net Income", value: totalRevenue30d - thisMonthExpenses,
                      color: totalRevenue30d - thisMonthExpenses >= 0 ? "text-green-600" : "text-red-600" },
                  ].map(row => (
                    <div key={row.label} className="flex justify-between items-center border-b border-gray-100 dark:border-white/5 pb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">{row.label}</span>
                      <span className={`font-bold text-sm ${row.color}`}>{formatCurrency(row.value)}</span>
                    </div>
                  ))}
                  <div className="pt-1">
                    <p className="text-xs text-gray-400">
                      Margin: {totalRevenue30d > 0 ? (((totalRevenue30d - thisMonthExpenses) / totalRevenue30d) * 100).toFixed(1) : 0}%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Category filter pills */}
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => setFilterCat("all")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filterCat === "all" ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900" : "bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/20"
                }`}>
                <Filter className="w-3 h-3" /> All ({expenses.length})
              </button>
              {categories.map(c => {
                const count = expenses.filter(e => e.category_id === c.id).length;
                if (count === 0) return null;
                return (
                  <button key={c.id} onClick={() => setFilterCat(c.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      filterCat === c.id
                        ? "text-white"
                        : "bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/20"
                    }`}
                    style={filterCat === c.id ? { backgroundColor: c.color } : {}}>
                    {c.name} ({count})
                  </button>
                );
              })}
            </div>

            {/* Expense list */}
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center mb-4">
                  <TrendingDown className="w-7 h-7 text-red-500" />
                </div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">No expenses yet</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-sm">
                  Track rent, utilities, salaries, and other costs to get a full picture of your business.
                </p>
                <button onClick={openAdd}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 transition-colors">
                  <Plus className="w-4 h-4" /> Add first expense
                </button>
              </div>
            ) : (
              <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
                      {["Date","Description","Category","Amount",""].map(h => (
                        <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                    {filtered.map(e => (
                      <tr key={e.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                        <td className="px-5 py-3.5 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                          {format(new Date(e.expense_date + "T00:00"), "MMM d, yyyy")}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-gray-900 dark:text-white">{e.description}</p>
                          {e.notes && <p className="text-xs text-gray-400 mt-0.5">{e.notes}</p>}
                          {e.is_recurring && (
                            <span className="text-[10px] font-medium text-violet-600 dark:text-violet-400">↻ Recurring {e.recur_interval}</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          {e.expense_categories ? (
                            <span className="flex items-center gap-1.5 text-xs font-medium w-fit px-2 py-0.5 rounded-full text-white"
                              style={{ backgroundColor: e.expense_categories.color }}>
                              {e.expense_categories.name}
                            </span>
                          ) : <span className="text-gray-400 text-xs">—</span>}
                        </td>
                        <td className="px-5 py-3.5 font-bold text-red-600 dark:text-red-400">{formatCurrency(e.amount)}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2 justify-end">
                            <button onClick={() => openEdit(e)} className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleDelete(e)} className="text-gray-400 hover:text-red-500 transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-50 dark:bg-white/5 border-t border-gray-200 dark:border-white/10">
                      <td colSpan={3} className="px-5 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300 text-right">Total</td>
                      <td className="px-5 py-3 font-bold text-red-600 dark:text-red-400">{formatCurrency(filtered.reduce((s, e) => s + Number(e.amount), 0))}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModal(null)} />
          <div className="relative bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10 shrink-0">
              <h2 className="font-bold text-gray-900 dark:text-white">{modal === "add" ? "Add Expense" : "Edit Expense"}</h2>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="overflow-y-auto flex-1">
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Description *</label>
                  <input value={f.description} onChange={e => setForm(x => ({ ...x, description: e.target.value }))}
                    placeholder="e.g. Monthly rent, Staff salary"
                    autoFocus
                    className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Amount (Rs.) *</label>
                    <input type="number" min="0" step="0.01" value={f.amount} onChange={e => setForm(x => ({ ...x, amount: e.target.value }))}
                      placeholder="0.00"
                      className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Date</label>
                    <input type="date" value={f.expense_date} onChange={e => setForm(x => ({ ...x, expense_date: e.target.value }))}
                      className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Category</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {categories.map(c => (
                      <button key={c.id} type="button" onClick={() => setForm(x => ({ ...x, category_id: c.id }))}
                        className={`py-2 px-2 rounded-xl text-xs font-medium transition-colors border-2 ${
                          f.category_id === c.id ? "text-white border-transparent" : "border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"
                        }`}
                        style={f.category_id === c.id ? { backgroundColor: c.color, borderColor: c.color } : {}}>
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Notes <span className="text-gray-400">(optional)</span></label>
                  <input value={f.notes} onChange={e => setForm(x => ({ ...x, notes: e.target.value }))}
                    placeholder="Any extra details..."
                    className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Recurring</p>
                    <p className="text-xs text-gray-500">Auto-repeats every period</p>
                  </div>
                  <button type="button" onClick={() => setForm(x => ({ ...x, is_recurring: !x.is_recurring }))}
                    className={`relative w-10 h-6 rounded-full transition-colors ${f.is_recurring ? "bg-violet-600" : "bg-gray-200 dark:bg-white/20"}`}>
                    <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${f.is_recurring ? "translate-x-5" : "translate-x-1"}`} />
                  </button>
                </div>
                {f.is_recurring && (
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Repeat Interval</label>
                    <select value={f.recur_interval} onChange={e => setForm(x => ({ ...x, recur_interval: e.target.value }))}
                      className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900">
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>
                )}
                {error && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-500/10 px-3 py-2 rounded-xl">{error}</p>}
              </div>
              <div className="px-6 py-4 border-t border-gray-100 dark:border-white/10 flex gap-3">
                <button type="button" onClick={() => setModal(null)}
                  className="flex-1 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl text-sm font-bold hover:bg-gray-700 dark:hover:bg-gray-100 disabled:opacity-40 transition-colors">
                  {saving ? "Saving…" : modal === "add" ? "Add Expense" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
