"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils/format";
import { format } from "date-fns";
import { Plus, Pencil, Trash2, Percent, Tag, X, Zap, ToggleLeft, ToggleRight } from "lucide-react";

const TYPE_OPTIONS = [
  { value: "percentage",   label: "Percentage Off",  desc: "e.g. 10% off" },
  { value: "fixed_amount", label: "Fixed Amount Off", desc: "e.g. Rs. 50 off" },
  { value: "buy_x_get_y", label: "Buy X Get Y",      desc: "e.g. Buy 2 Get 1 Free" },
];

const SCOPE_OPTIONS = [
  { value: "store",    label: "Entire Store" },
  { value: "category", label: "Specific Category" },
  { value: "product",  label: "Specific Product" },
];

const EMPTY = {
  name: "", description: "", type: "percentage", value: "", scope: "store",
  category_id: "", product_id: "", min_order_amount: "",
  buy_quantity: "2", get_quantity: "1",
  starts_at: "", ends_at: "", is_active: true,
};

function isLive(promo) {
  if (!promo.is_active) return false;
  const now = new Date();
  if (promo.starts_at && new Date(promo.starts_at) > now) return false;
  if (promo.ends_at && new Date(promo.ends_at) < now) return false;
  return true;
}

export default function PromotionsClient({ promotions: initial, categories, products }) {
  const router = useRouter();
  const [promotions, setPromotions] = useState(initial);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [isPending, startTransition] = useTransition();

  const liveCount = promotions.filter(isLive).length;

  function openAdd() { setForm(EMPTY); setError(null); setModal("add"); }
  function openEdit(p) {
    setForm({
      name: p.name, description: p.description ?? "", type: p.type,
      value: String(p.value), scope: p.scope,
      category_id: p.category_id ?? "", product_id: p.product_id ?? "",
      min_order_amount: p.min_order_amount ? String(p.min_order_amount) : "",
      buy_quantity: String(p.buy_quantity ?? 2), get_quantity: String(p.get_quantity ?? 1),
      starts_at: p.starts_at ? p.starts_at.slice(0, 16) : "",
      ends_at: p.ends_at ? p.ends_at.slice(0, 16) : "",
      is_active: p.is_active,
    });
    setError(null);
    setModal(p);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) { setError("Name is required"); return; }
    if (!form.value || isNaN(parseFloat(form.value))) { setError("Discount value is required"); return; }
    setSaving(true); setError(null);

    const body = {
      name: form.name.trim(), description: form.description.trim(),
      type: form.type, value: parseFloat(form.value),
      scope: form.scope,
      category_id: form.scope === "category" ? form.category_id || null : null,
      product_id: form.scope === "product" ? form.product_id || null : null,
      min_order_amount: form.min_order_amount ? parseFloat(form.min_order_amount) : 0,
      buy_quantity: parseInt(form.buy_quantity) || 1,
      get_quantity: parseInt(form.get_quantity) || 1,
      starts_at: form.starts_at || null,
      ends_at: form.ends_at || null,
      is_active: form.is_active,
    };

    try {
      const isEdit = modal !== "add";
      const res = await fetch(isEdit ? `/api/promotions/${modal.id}` : "/api/promotions", {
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

  async function handleDelete(p) {
    if (!confirm(`Delete promotion "${p.name}"?`)) return;
    await fetch(`/api/promotions/${p.id}`, { method: "DELETE" });
    startTransition(() => router.refresh());
  }

  async function toggleActive(p) {
    await fetch(`/api/promotions/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !p.is_active }),
    });
    startTransition(() => router.refresh());
  }

  const f = form;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1C1C1E] shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Promotions</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {liveCount} active · {promotions.length} total — auto-applied at POS &amp; storefront
            </p>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors">
            <Plus className="w-4 h-4" /> New Promotion
          </button>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-6">
        {promotions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-14 h-14 rounded-2xl bg-pink-50 dark:bg-pink-500/10 flex items-center justify-center mb-4">
              <Percent className="w-7 h-7 text-pink-500" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">No promotions yet</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-sm">
              Create discounts that auto-apply at checkout — percentage off, fixed amount, buy X get Y.
            </p>
            <button onClick={openAdd}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 transition-colors">
              <Plus className="w-4 h-4" /> Create first promotion
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {promotions.map(p => {
              const live = isLive(p);
              return (
                <div key={p.id} className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        live ? "bg-pink-100 dark:bg-pink-500/20" : "bg-gray-100 dark:bg-white/5"
                      }`}>
                        {p.type === "buy_x_get_y"
                          ? <Zap className={`w-5 h-5 ${live ? "text-pink-600" : "text-gray-400"}`} />
                          : <Percent className={`w-5 h-5 ${live ? "text-pink-600" : "text-gray-400"}`} />
                        }
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{p.name}</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {p.type === "percentage" && `${p.value}% off`}
                          {p.type === "fixed_amount" && `Rs. ${p.value} off`}
                          {p.type === "buy_x_get_y" && `Buy ${p.buy_quantity} Get ${p.get_quantity}`}
                          {" · "}
                          {p.scope === "store" ? "Entire store" : p.scope === "category" ? "By category" : "By product"}
                        </p>
                      </div>
                    </div>

                    {/* Toggle */}
                    <button onClick={() => toggleActive(p)} title={p.is_active ? "Deactivate" : "Activate"}>
                      {p.is_active
                        ? <ToggleRight className="w-7 h-7 text-green-500" />
                        : <ToggleLeft className="w-7 h-7 text-gray-300 dark:text-gray-600" />
                      }
                    </button>
                  </div>

                  {/* Meta */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded-full ${
                      live
                        ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400"
                        : "bg-gray-100 text-gray-500 dark:bg-white/10 dark:text-gray-400"
                    }`}>
                      {live ? "Live" : "Inactive"}
                    </span>
                    {p.min_order_amount > 0 && (
                      <span className="px-2 py-0.5 text-[10px] font-medium bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 rounded-full">
                        Min {formatCurrency(p.min_order_amount)}
                      </span>
                    )}
                    {p.ends_at && (
                      <span className="px-2 py-0.5 text-[10px] font-medium bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 rounded-full">
                        Ends {format(new Date(p.ends_at), "MMM d")}
                      </span>
                    )}
                  </div>

                  {p.description && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">{p.description}</p>
                  )}

                  <div className="flex gap-2 pt-1 border-t border-gray-100 dark:border-white/5 mt-2">
                    <button onClick={() => openEdit(p)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold border border-gray-200 dark:border-white/10 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <button onClick={() => handleDelete(p)}
                      className="w-8 h-8 flex items-center justify-center border border-gray-200 dark:border-white/10 rounded-lg text-gray-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModal(null)} />
          <div className="relative bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10 shrink-0">
              <h2 className="font-bold text-gray-900 dark:text-white">
                {modal === "add" ? "New Promotion" : "Edit Promotion"}
              </h2>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="overflow-y-auto flex-1">
              <div className="p-6 space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Promotion Name *</label>
                  <input value={f.name} onChange={e => setForm(x => ({ ...x, name: e.target.value }))}
                    placeholder="e.g. Weekend Sale, Buy 2 Get 1"
                    autoFocus
                    className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white" />
                </div>

                {/* Type */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Discount Type *</label>
                  <div className="grid grid-cols-3 gap-2">
                    {TYPE_OPTIONS.map(t => (
                      <button key={t.value} type="button" onClick={() => setForm(x => ({ ...x, type: t.value }))}
                        className={`p-2.5 rounded-xl border-2 text-left transition-colors ${
                          f.type === t.value
                            ? "border-pink-500 bg-pink-50 dark:bg-pink-500/10"
                            : "border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5"
                        }`}>
                        <p className={`text-xs font-semibold ${f.type === t.value ? "text-pink-700 dark:text-pink-400" : "text-gray-700 dark:text-gray-300"}`}>{t.label}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{t.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Value */}
                {f.type !== "buy_x_get_y" ? (
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                      {f.type === "percentage" ? "Discount %" : "Discount Amount (Rs.)"}
                    </label>
                    <div className="relative">
                      <input type="number" min="0" max={f.type === "percentage" ? "100" : undefined} step="0.01"
                        value={f.value} onChange={e => setForm(x => ({ ...x, value: e.target.value }))}
                        placeholder={f.type === "percentage" ? "10" : "50"}
                        className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white" />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                        {f.type === "percentage" ? "%" : "Rs."}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Buy Quantity</label>
                      <input type="number" min="1" value={f.buy_quantity}
                        onChange={e => setForm(x => ({ ...x, buy_quantity: e.target.value }))}
                        className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Get Free Quantity</label>
                      <input type="number" min="1" value={f.get_quantity}
                        onChange={e => setForm(x => ({ ...x, get_quantity: e.target.value }))}
                        className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                    </div>
                  </div>
                )}

                {/* Scope */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Apply To</label>
                  <select value={f.scope} onChange={e => setForm(x => ({ ...x, scope: e.target.value }))}
                    className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900">
                    {SCOPE_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>

                {f.scope === "category" && (
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Category</label>
                    <select value={f.category_id} onChange={e => setForm(x => ({ ...x, category_id: e.target.value }))}
                      className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900">
                      <option value="">Select a category</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                )}

                {f.scope === "product" && (
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Product</label>
                    <select value={f.product_id} onChange={e => setForm(x => ({ ...x, product_id: e.target.value }))}
                      className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900">
                      <option value="">Select a product</option>
                      {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                )}

                {/* Min order */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Minimum Order Amount <span className="text-gray-400">(optional)</span></label>
                  <input type="number" min="0" step="0.01" value={f.min_order_amount}
                    onChange={e => setForm(x => ({ ...x, min_order_amount: e.target.value }))}
                    placeholder="0 = no minimum"
                    className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                </div>

                {/* Date range */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Start Date <span className="text-gray-400">(optional)</span></label>
                    <input type="datetime-local" value={f.starts_at}
                      onChange={e => setForm(x => ({ ...x, starts_at: e.target.value }))}
                      className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">End Date <span className="text-gray-400">(optional)</span></label>
                    <input type="datetime-local" value={f.ends_at}
                      onChange={e => setForm(x => ({ ...x, ends_at: e.target.value }))}
                      className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                  </div>
                </div>

                {/* Active toggle */}
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Active</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Promotion will auto-apply when conditions match</p>
                  </div>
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
                  {saving ? "Saving…" : modal === "add" ? "Create Promotion" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
