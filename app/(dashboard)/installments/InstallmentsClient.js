"use client";

import { useState, useMemo } from "react";
import {
  Plus, X, Search, ChevronDown, ChevronUp, CreditCard,
  CheckCircle, Clock, AlertCircle, Ban, User, Calendar, DollarSign
} from "lucide-react";
import { format, isPast, isToday } from "date-fns";

const fmt = (n) => `Rs. ${Number(n ?? 0).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const STATUS_CONFIG = {
  active:    { label: "Active",    color: "bg-blue-100 text-blue-700",    icon: Clock },
  completed: { label: "Completed", color: "bg-emerald-100 text-emerald-700", icon: CheckCircle },
  defaulted: { label: "Defaulted", color: "bg-red-100 text-red-700",      icon: AlertCircle },
  cancelled: { label: "Cancelled", color: "bg-gray-100 text-gray-500",    icon: Ban },
};

const PAY_STATUS = {
  pending: { color: "bg-amber-100 text-amber-700", label: "Pending" },
  paid:    { color: "bg-emerald-100 text-emerald-700", label: "Paid" },
  overdue: { color: "bg-red-100 text-red-700", label: "Overdue" },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.active;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}>
      <Icon size={11} /> {cfg.label}
    </span>
  );
}

function NewPlanModal({ customers, onClose, onSave }) {
  const [form, setForm] = useState({
    customer_id: "", total_amount: "", deposit_amount: "0",
    installment_amount: "", total_installments: "",
    frequency: "monthly", start_date: format(new Date(), "yyyy-MM-dd"), notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const amountLeft = () => {
    const total = parseFloat(form.total_amount) || 0;
    const deposit = parseFloat(form.deposit_amount) || 0;
    const instAmt = parseFloat(form.installment_amount) || 0;
    const count = parseInt(form.total_installments) || 0;
    return { left: total - deposit, covered: instAmt * count, total };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setError("");
    try {
      const res = await fetch("/api/installments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error); return; }
      onSave(json.plan);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const { left, covered } = amountLeft();

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">New Installment Plan</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

          {/* Customer */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Customer *</label>
            <select
              value={form.customer_id}
              onChange={e => set("customer_id", e.target.value)}
              required
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
            >
              <option value="">Select customer…</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name}{c.phone ? ` — ${c.phone}` : ""}</option>
              ))}
            </select>
          </div>

          {/* Amounts */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Total Amount (Rs.) *</label>
              <input type="number" min="0" step="0.01" value={form.total_amount} onChange={e => set("total_amount", e.target.value)}
                required placeholder="0.00"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Deposit (Rs.)</label>
              <input type="number" min="0" step="0.01" value={form.deposit_amount} onChange={e => set("deposit_amount", e.target.value)}
                placeholder="0.00"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
            </div>
          </div>

          {/* Installment details */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Installment Amount (Rs.) *</label>
              <input type="number" min="0" step="0.01" value={form.installment_amount} onChange={e => set("installment_amount", e.target.value)}
                required placeholder="0.00"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">No. of Installments *</label>
              <input type="number" min="1" max="120" value={form.total_installments} onChange={e => set("total_installments", e.target.value)}
                required placeholder="12"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
            </div>
          </div>

          {/* Amount summary hint */}
          {form.total_amount && form.installment_amount && form.total_installments && (
            <div className={`text-xs rounded-lg px-3 py-2 ${Math.abs(covered - left) < 1 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
              Balance after deposit: {fmt(left)} · Covered by installments: {fmt(covered)}
              {Math.abs(covered - left) > 1 && "·  Amounts don't match"}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Frequency</label>
              <select value={form.frequency} onChange={e => set("frequency", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
                <option value="monthly">Monthly</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Start Date</label>
              <input type="date" value={form.start_date} onChange={e => set("start_date", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
            <textarea value={form.notes} onChange={e => set("notes", e.target.value)}
              rows={2} placeholder="Optional notes…"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none" />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 px-4 py-2.5 text-sm bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors disabled:opacity-50">
              {saving ? "Creating…" : "Create Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PaymentModal({ payment, planId, onClose, onPaid }) {
  const [paidDate, setPaidDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [method, setMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/installments/${planId}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_id: payment.id, paid_date: paidDate, payment_method: method, notes }),
      });
      const json = await res.json();
      if (res.ok) onPaid(json.plan);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-900">Record Payment</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="bg-violet-50 rounded-xl p-3 text-sm">
            <p className="text-violet-700 font-semibold">Installment #{payment.installment_number}</p>
            <p className="text-violet-600 text-lg font-bold mt-0.5">{fmt(payment.amount)}</p>
            <p className="text-violet-500 text-xs mt-0.5">Due: {payment.due_date}</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Date Paid</label>
            <input type="date" value={paidDate} onChange={e => setPaidDate(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Payment Method</label>
            <select value={method} onChange={e => setMethod(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="online">Online</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
            <input type="text" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 px-4 py-2.5 text-sm bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50">
              {saving ? "Saving…" : "Mark Paid"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PlanRow({ plan, onStatusChange }) {
  const [expanded, setExpanded] = useState(false);
  const [payModal, setPayModal] = useState(null);
  const [localPlan, setLocalPlan] = useState(plan);

  const payments = localPlan.installment_payments ?? [];
  const progress = localPlan.total_installments > 0
    ? (localPlan.paid_installments / localPlan.total_installments) * 100
    : 0;

  const nextPayment = payments.find(p => p.status === "pending" || p.status === "overdue");

  const handlePaid = (updatedPlan) => {
    setLocalPlan(prev => ({
      ...prev,
      paid_installments: updatedPlan.paid_installments,
      status: updatedPlan.status,
      next_due_date: updatedPlan.next_due_date,
      installment_payments: prev.installment_payments.map(p =>
        p.id === payModal.id ? { ...p, status: "paid" } : p
      ),
    }));
    setPayModal(null);
    onStatusChange();
  };

  const getPaymentRowStyle = (p) => {
    if (p.status === "paid") return "text-emerald-600";
    if (isPast(new Date(p.due_date)) && !isToday(new Date(p.due_date))) return "text-red-500";
    if (isToday(new Date(p.due_date))) return "text-amber-600";
    return "text-gray-600";
  };

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
                <CreditCard size={18} className="text-violet-600" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-gray-900 text-sm">{localPlan.plan_number}</p>
                  <StatusBadge status={localPlan.status} />
                </div>
                <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                  <User size={11} /> {localPlan.customers?.name ?? "Unknown customer"}
                </p>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-sm font-bold text-gray-900">{fmt(localPlan.total_amount)}</p>
              <p className="text-xs text-gray-400">{localPlan.paid_installments}/{localPlan.total_installments} paid</p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-3">
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-violet-400 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>{progress.toFixed(0)}% complete</span>
              {localPlan.next_due_date && localPlan.status === "active" && (
                <span className="flex items-center gap-1">
                  <Calendar size={10} /> Next: {localPlan.next_due_date}
                </span>
              )}
            </div>
          </div>

          {/* Quick pay button */}
          {nextPayment && localPlan.status === "active" && (
            <button
              onClick={() => setPayModal(nextPayment)}
              className="mt-3 w-full py-2 text-xs font-medium text-violet-700 bg-violet-50 hover:bg-violet-100 rounded-xl transition-colors flex items-center justify-center gap-1.5"
            >
              <DollarSign size={13} /> Record Payment #{nextPayment.installment_number} · {fmt(nextPayment.amount)}
            </button>
          )}
        </div>

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded(e => !e)}
          className="w-full px-4 py-2 flex items-center justify-center gap-1 text-xs text-gray-400 hover:bg-gray-50 border-t border-gray-50 transition-colors"
        >
          {expanded ? <><ChevronUp size={13} /> Hide schedule</> : <><ChevronDown size={13} /> View schedule</>}
        </button>

        {/* Payment schedule */}
        {expanded && (
          <div className="border-t border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50 text-gray-500">
                    <th className="px-4 py-2 text-left font-medium">#</th>
                    <th className="px-4 py-2 text-left font-medium">Due Date</th>
                    <th className="px-4 py-2 text-right font-medium">Amount</th>
                    <th className="px-4 py-2 text-center font-medium">Status</th>
                    <th className="px-4 py-2 text-left font-medium">Paid On</th>
                    <th className="px-4 py-2 text-left font-medium">Method</th>
                    <th className="px-4 py-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {[...payments].sort((a, b) => a.installment_number - b.installment_number).map(p => {
                    const overdue = p.status === "pending" && isPast(new Date(p.due_date)) && !isToday(new Date(p.due_date));
                    const effectiveStatus = overdue ? "overdue" : p.status;
                    const psc = PAY_STATUS[effectiveStatus] ?? PAY_STATUS.pending;
                    return (
                      <tr key={p.id} className="hover:bg-gray-50/50">
                        <td className="px-4 py-2.5 font-medium text-gray-700">{p.installment_number}</td>
                        <td className={`px-4 py-2.5 ${getPaymentRowStyle(p)}`}>{p.due_date}</td>
                        <td className="px-4 py-2.5 text-right font-medium text-gray-800">{fmt(p.amount)}</td>
                        <td className="px-4 py-2.5 text-center">
                          <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${psc.color}`}>{psc.label}</span>
                        </td>
                        <td className="px-4 py-2.5 text-gray-500">{p.paid_date ?? "—"}</td>
                        <td className="px-4 py-2.5 text-gray-500 capitalize">{p.paid_date ? (p.payment_method ?? "cash") : "—"}</td>
                        <td className="px-4 py-2.5">
                          {p.status === "pending" && localPlan.status === "active" && (
                            <button
                              onClick={() => setPayModal(p)}
                              className="text-xs text-violet-600 hover:text-violet-800 font-medium"
                            >
                              Pay
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {payModal && (
        <PaymentModal payment={payModal} planId={localPlan.id} onClose={() => setPayModal(null)} onPaid={handlePaid} />
      )}
    </>
  );
}

export default function InstallmentsClient({ plans: initialPlans, customers }) {
  const [plans, setPlans] = useState(initialPlans);
  const [showNew, setShowNew] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const stats = useMemo(() => {
    const active = plans.filter(p => p.status === "active");
    const totalOutstanding = active.reduce((s, p) => {
      const remaining = (p.total_installments - p.paid_installments) * p.installment_amount;
      return s + remaining;
    }, 0);
    const overdue = active.filter(p => p.next_due_date && isPast(new Date(p.next_due_date)) && !isToday(new Date(p.next_due_date)));
    return { active: active.length, totalOutstanding, overdue: overdue.length, total: plans.length };
  }, [plans]);

  const filtered = useMemo(() => {
    return plans.filter(p => {
      const matchStatus = statusFilter === "all" || p.status === statusFilter;
      const q = search.toLowerCase();
      const matchSearch = !q || p.plan_number.toLowerCase().includes(q) || p.customers?.name?.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [plans, search, statusFilter]);

  const handleSave = (newPlan) => {
    setPlans(prev => [{ ...newPlan, installment_payments: [] }, ...prev]);
    setShowNew(false);
  };

  const fmt2 = (n) => `Rs. ${(Number(n ?? 0) / 1000).toFixed(1)}k`;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Installment Plans</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track customer payment schedules</p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 text-white text-sm font-medium rounded-xl hover:bg-violet-700 transition-colors shadow-sm"
        >
          <Plus size={16} /> New Plan
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Plans", value: stats.total, color: "#7C3AED" },
          { label: "Active Plans", value: stats.active, color: "#3B82F6" },
          { label: "Overdue", value: stats.overdue, color: "#EF4444" },
          { label: "Outstanding", value: fmt2(stats.totalOutstanding), color: "#F59E0B" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className="text-xl font-bold mt-1" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by plan # or customer…"
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {["all", "active", "completed", "defaulted", "cancelled"].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 text-xs font-medium rounded-xl transition-colors capitalize ${
                statusFilter === s ? "bg-violet-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {s === "all" ? "All" : STATUS_CONFIG[s]?.label}
            </button>
          ))}
        </div>
      </div>

      {/* Plans list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <CreditCard size={36} className="text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">No installment plans found</p>
            <button onClick={() => setShowNew(true)} className="mt-3 text-sm text-violet-600 hover:underline">
              Create the first plan
            </button>
          </div>
        ) : (
          filtered.map(p => (
            <PlanRow key={p.id} plan={p} onStatusChange={() => {}} />
          ))
        )}
      </div>

      {showNew && (
        <NewPlanModal customers={customers} onClose={() => setShowNew(false)} onSave={handleSave} />
      )}
    </div>
  );
}
