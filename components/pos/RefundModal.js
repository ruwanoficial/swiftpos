"use client";

import { useState } from "react";
import { formatCurrency } from "@/lib/utils/format";
import { X, RotateCcw, Package, AlertCircle } from "lucide-react";

export default function RefundModal({ order, items, onClose, onRefunded }) {
  const original=items??[]
  const gross=original.reduce((sum,i)=>sum+Number(i.total),0)
  const prior=original.reduce((sum,i)=>sum+i.unit_price*(i.refunded_quantity??0),0)
  items=original.map(i=>({...i,quantity:i.quantity-(i.refunded_quantity??0)})).filter(i=>i.quantity>0)
  const [selected, setSelected] = useState(() =>
    Object.fromEntries((items ?? []).map(i => [i.id, { checked: false, qty: i.quantity }]))
  );
  const [reason, setReason] = useState("");
  const [restock, setRestock] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const selectedItems = (items ?? []).filter(i => selected[i.id]?.checked);
  const selectedGross = selectedItems.reduce((s, i) => s + i.unit_price * selected[i.id].qty, 0);
  const refundTotal=Math.max(0,Math.round((order.total*(prior+selectedGross)/(gross||1)-(order.refund_amount??0))*100)/100)
  const canSubmit = selectedItems.length > 0;

  function toggleItem(id) {
    setSelected(prev => ({
      ...prev,
      [id]: { ...prev[id], checked: !prev[id].checked },
    }));
  }

  function setQty(id, qty, max) {
    const v = Math.min(Math.max(1, parseInt(qty) || 1), max);
    setSelected(prev => ({ ...prev, [id]: { ...prev[id], qty: v } }));
  }

  async function handleSubmit() {
    setProcessing(true);
    setError(null);

    try {
      const payload = {
        items: selectedItems.map(i => ({
          orderItemId: i.id, previous:i.refunded_quantity??0,
          productId: i.product_id,
          variantId: i.variant_id ?? null,
          quantity: selected[i.id].qty,
          unitPrice: i.unit_price,
        })),
        reason,
        restock,
      };

      const res = await fetch(`/api/orders/${order.id}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Refund failed");

      onRefunded?.(data);
    } catch (err) {
      setError(err.message);
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">

        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10 shrink-0">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-red-500" />
            <h2 className="font-bold text-gray-900 dark:text-white">Process Refund</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>

        <div className="overflow-y-auto flex-1 p-6 space-y-5">

          {/* Item selection */}
          <div>
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Select items to refund</p>
            <div className="space-y-2">
              {(items ?? []).map(item => {
                const state = selected[item.id];
                return (
                  <div key={item.id}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-colors cursor-pointer ${
                      state?.checked
                        ? "border-red-200 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10"
                        : "border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5"
                    }`}
                    onClick={() => toggleItem(item.id)}>
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                      state?.checked ? "bg-red-500 border-red-500" : "border-gray-300 dark:border-white/30"
                    }`}>
                      {state?.checked && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.product_name}</p>
                      {item.variant_name && <p className="text-xs text-gray-400">{item.variant_name}</p>}
                      <p className="text-xs text-gray-500 dark:text-gray-400">{formatCurrency(item.unit_price)} each</p>
                    </div>

                    {state?.checked ? (
                      <div className="flex items-center gap-2 shrink-0" onClick={e => e.stopPropagation()}>
                        <button onClick={() => setQty(item.id, state.qty - 1, item.quantity)}
                          className="w-7 h-7 rounded-lg border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 text-lg font-bold">
                          −
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-gray-900 dark:text-white">{state.qty}</span>
                        <button onClick={() => setQty(item.id, state.qty + 1, item.quantity)}
                          className="w-7 h-7 rounded-lg border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 text-lg font-bold">
                          +
                        </button>
                        <span className="text-xs text-gray-400 ml-1">/ {item.quantity}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 shrink-0">Qty: {item.quantity}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                restock ? "bg-violet-600 border-violet-600" : "border-gray-300 dark:border-white/30"
              }`} onClick={() => setRestock(v => !v)}>
                {restock && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Restock items</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Return quantity back to inventory</p>
              </div>
            </label>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Reason (optional)</label>
              <input value={reason} onChange={e => setReason(e.target.value)}
                placeholder="Customer return, defective item, wrong item…"
                className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
          </div>

          {/* Refund total */}
          {selectedItems.length > 0 && (
            <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-xl p-4">
              <div className="flex justify-between text-sm text-red-700 dark:text-red-400 mb-1">
                <span>{selectedItems.length} item{selectedItems.length !== 1 ? "s" : ""} selected</span>
                <span>{selectedItems.reduce((s, i) => s + selected[i.id].qty, 0)} units</span>
              </div>
              <div className="flex justify-between font-bold text-red-800 dark:text-red-300 text-lg">
                <span>Refund amount</span>
                <span>{formatCurrency(refundTotal)}</span>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
            </div>
          )}
        </div>

        <div className="px-6 pb-5 pt-3 border-t border-gray-100 dark:border-white/10 shrink-0">
          <button onClick={handleSubmit} disabled={!canSubmit || processing}
            className="w-full py-3 bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors">
            {processing ? "Processing…" : `Refund ${canSubmit ? formatCurrency(refundTotal) : "—"}`}
          </button>
        </div>
      </div>
    </div>
  );
}
