"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils/format";
import { format } from "date-fns";
import { Plus, Ticket, Copy, Pencil, Trash2, X, Shuffle, ToggleLeft, ToggleRight } from "lucide-react";

const EMPTY = {
  code: "", description: "", type: "percentage", value: "",
  min_order_amount: "", max_uses: "", per_customer_limit: "1",
  expires_at: "", is_active: true,
};

function randomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export default function CouponsClient({ coupons: initial }) {
  const router = useRouter();
  const [coupons, setCoupons] = useState(initial);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(null);
  const [isPending, startTransition] = useTransition();

  function openAdd() {
    setForm({ ...EMPTY, code: randomCode() });
    setError(null);
    setModal("add");
  }

  function openEdit(c) {
    setForm({
      code: c.code, description: c.description ?? "", type: c.type,
      value: String(c.value), min_order_amount: c.min_order_amount ? String(c.min_order_amount) : "",
      max_uses: c.max_uses ? String(c.max_uses) : "",
      per_customer_limit: String(c.per_customer_limit ?? 1),
      expires_at: c.expires_at ? c.expires_at.slice(0, 16) : "",
      is_active: c.is_active,
    });
    setError(null);
    setModal(c);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.code.trim()) { setError("Code is required"); return; }
    if (!form.value || isNaN(parseFloat(form.value))) { setError("Value is required"); return; }
    setSaving(true); setError(null);

    const body = {
      code: form.code.trim().toUpperCase(),
      description: form.description.trim() || null,
      type: form.type,
      value: parseFloat(form.value),
      min_order_amount: form.min_order_amount ? parseFloat(form.min_order_amount) : 0,
      max_uses: form.max_uses ? parseInt(form.max_uses) : null,
      per_customer_limit: parseInt(form.per_customer_limit) || 1,
      expires_at: form.expires_at || null,
      is_active: form.is_active,
    };

    try {
      const isEdit = modal !== "add";
      const res = await fetch(isEdit ? `/api/coupons/${modal.id}` : "/api/coupons", {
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

  async function handleDelete(c) {
    if (!confirm(`Delete coupon "${c.code}"?`)) return;
    await fetch(`/api/coupons/${c.id}`, { method: "DELETE" });
    startTransition(() => router.refresh());
  }

  async function toggleActive(c) {
    await fetch(`/api/coupons/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !c.is_active }),
    });
    startTransition(() => router.refresh());
  }

  function copyCode(code) {
    navigator.clipboard.writeText(code);
    setCopied(code);
    setTimeout(() => setCopied(null), 1500);
  }

  const f = form;
  const activeCount = coupons.filter(c => c.is_active).length;

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-5 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1C1C1E] shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Coupon Codes</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {activeCount} active · {coupons.length} total — apply at POS checkout
            </p>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors">
            <Plus className="w-4 h-4" /> New Coupon
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {coupons.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center mb-4">
              <Ticket className="w-7 h-7 text-blue-500" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">No coupon codes yet</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-sm">
              Create discount codes your cashiers can type at checkout — or share with customers.
            </p>
            <button onClick={openAdd}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 transition-colors">
              <Plus className="w-4 h-4" /> Create first coupon
            </button>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Code</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Discount</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Uses</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Expires</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                {coupons.map(c => {
                  const usesCount = c.coupon_uses?.length ?? c.uses_count ?? 0;
                  const isExpired = c.expires_at && new Date(c.expires_at) < new Date();
                  const isFull = c.max_uses && usesCount >= c.max_uses;

                  return (
                    <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <code className="font-mono font-bold text-gray-900 dark:text-white bg-gray-100 dark:bg-white/10 px-2.5 py-1 rounded-lg text-sm tracking-wider">
                            {c.code}
                          </code>
                          <button onClick={() => copyCode(c.code)} title="Copy code"
                            className="text-gray-400 hover:text-violet-600 transition-colors">
                            {copied === c.code
                              ? <span className="text-[10px] text-green-600 font-bold">Copied!</span>
                              : <Copy className="w-3.5 h-3.5" />
                            }
                          </button>
                        </div>
                        {c.description && <p className="text-xs text-gray-400 mt-0.5">{c.description}</p>}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {c.type === "percentage" ? `${c.value}%` : formatCurrency(c.value)} off
                        </p>
                        {c.min_order_amount > 0 && (
                          <p className="text-xs text-gray-400">Min {formatCurrency(c.min_order_amount)}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`font-medium ${isFull ? "text-red-600" : "text-gray-700 dark:text-gray-300"}`}>
                          {usesCount}{c.max_uses ? `/${c.max_uses}` : ""}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 hidden md:table-cell">
                        {c.expires_at ? (
                          <span className={`text-sm ${isExpired ? "text-red-500" : "text-gray-500 dark:text-gray-400"}`}>
                            {isExpired ? "Expired " : ""}{format(new Date(c.expires_at), "MMM d, yyyy")}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs">No expiry</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <button onClick={() => toggleActive(c)}>
                          {c.is_active && !isExpired && !isFull
                            ? <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 rounded-full">Active</span>
                            : <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-gray-100 text-gray-500 dark:bg-white/10 dark:text-gray-400 rounded-full">
                                {isExpired ? "Expired" : isFull ? "Used up" : "Inactive"}
                              </span>
                          }
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2 justify-end">
                          <button onClick={() => openEdit(c)} className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDelete(c)} className="text-gray-400 hover:text-red-500 transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModal(null)} />
          <div className="relative bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10 shrink-0">
              <h2 className="font-bold text-gray-900 dark:text-white">
                {modal === "add" ? "New Coupon Code" : `Edit ${modal.code}`}
              </h2>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="overflow-y-auto flex-1">
              <div className="p-6 space-y-4">
                {/* Code */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Coupon Code *</label>
                  <div className="flex gap-2">
                    <input value={f.code} onChange={e => setForm(x => ({ ...x, code: e.target.value.toUpperCase() }))}
                      placeholder="SAVE10"
                      autoFocus
                      className="flex-1 h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm font-mono tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white" />
                    <button type="button" onClick={() => setForm(x => ({ ...x, code: randomCode() }))}
                      title="Generate random code"
                      className="w-10 h-10 border border-gray-200 dark:border-white/10 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                      <Shuffle className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Type + value */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Type</label>
                    <select value={f.type} onChange={e => setForm(x => ({ ...x, type: e.target.value }))}
                      className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900">
                      <option value="percentage">Percentage %</option>
                      <option value="fixed_amount">Fixed Amount Rs.</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                      Value {f.type === "percentage" ? "(%)" : "(Rs.)"}
                    </label>
                    <input type="number" min="0" max={f.type === "percentage" ? "100" : undefined} step="0.01"
                      value={f.value} onChange={e => setForm(x => ({ ...x, value: e.target.value }))}
                      placeholder={f.type === "percentage" ? "10" : "100"}
                      className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                  </div>
                </div>

                {/* Min order */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Minimum Order <span className="text-gray-400">(Rs., optional)</span></label>
                  <input type="number" min="0" value={f.min_order_amount}
                    onChange={e => setForm(x => ({ ...x, min_order_amount: e.target.value }))}
                    placeholder="0 = no minimum"
                    className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                </div>

                {/* Usage limits */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Max Total Uses <span className="text-gray-400">(optional)</span></label>
                    <input type="number" min="1" value={f.max_uses}
                      onChange={e => setForm(x => ({ ...x, max_uses: e.target.value }))}
                      placeholder="Unlimited"
                      className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Per Customer Limit</label>
                    <input type="number" min="1" value={f.per_customer_limit}
                      onChange={e => setForm(x => ({ ...x, per_customer_limit: e.target.value }))}
                      className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                  </div>
                </div>

                {/* Expiry */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Expiry Date <span className="text-gray-400">(optional)</span></label>
                  <input type="datetime-local" value={f.expires_at}
                    onChange={e => setForm(x => ({ ...x, expires_at: e.target.value }))}
                    className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Description <span className="text-gray-400">(optional, internal note)</span></label>
                  <input value={f.description} onChange={e => setForm(x => ({ ...x, description: e.target.value }))}
                    placeholder="e.g. Ramadan special, VIP customers only"
                    className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                </div>

                {/* Active */}
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Active</p>
                  <button type="button" onClick={() => setForm(x => ({ ...x, is_active: !x.is_active }))}>
                    {f.is_active
                      ? <ToggleRight className="w-8 h-8 text-green-500" />
                      : <ToggleLeft className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                    }
                  </button>
                </div>

                {error && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-500/10 px-3 py-2 rounded-xl">{error}</p>}
              </div>

              <div className="px-6 py-4 border-t border-gray-100 dark:border-white/10 flex gap-3">
                <button type="button" onClick={() => setModal(null)}
                  className="flex-1 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl text-sm font-bold hover:bg-gray-700 dark:hover:bg-gray-100 disabled:opacity-40 transition-colors">
                  {saving ? "Saving…" : modal === "add" ? "Create Coupon" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
