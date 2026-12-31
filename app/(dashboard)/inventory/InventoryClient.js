"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils/format";
import { format } from "date-fns";
import { Plus, Minus, Package, History, ArrowUpCircle, ArrowDownCircle, AlertTriangle } from "lucide-react";

const REASONS = [
  { value: "adjustment", label: "Stock Recount" },
  { value: "purchase",   label: "Purchase / Received" },
  { value: "damage",     label: "Damaged / Written Off" },
  { value: "return",     label: "Customer Return" },
  { value: "transfer",   label: "Transfer" },
];

const MOVEMENT_COLORS = {
  purchase:   "text-green-700 bg-green-50 border-green-200",
  sale:       "text-blue-700 bg-blue-50 border-blue-200",
  return:     "text-violet-700 bg-violet-50 border-violet-200",
  adjustment: "text-gray-700 bg-gray-50 border-gray-200",
  damage:     "text-red-700 bg-red-50 border-red-200",
  transfer:   "text-amber-700 bg-amber-50 border-amber-200",
};

export default function InventoryClient({ locationId, inventory, logs, products }) {
  const router = useRouter();
  const [tab, setTab] = useState("stock");
  const [adjusting, setAdjusting] = useState(null); // product object
  const [isPending, startTransition] = useTransition();

  // Adjust modal state
  const [direction, setDirection] = useState("add");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("adjustment");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [adjError, setAdjError] = useState(null);

  // Stats
  const totalValue = inventory.reduce((s, p) => s + p.stock_quantity * p.cost_price, 0);
  const lowStockCount = inventory.filter(p => p.stock_quantity > 0 && p.stock_quantity <= p.low_stock_threshold).length;
  const outOfStockCount = inventory.filter(p => p.stock_quantity <= 0).length;

  function openAdjust(product) {
    setAdjusting(product);
    setDirection("add");
    setQuantity("");
    setReason("adjustment");
    setNotes("");
    setAdjError(null);
  }

  async function handleAdjust(e) {
    e.preventDefault();
    const qty = parseInt(quantity) || 0;
    if (qty <= 0) { setAdjError("Enter a quantity greater than 0"); return; }

    setSaving(true);
    setAdjError(null);

    const quantityChange = direction === "add" ? qty : -qty;

    try {
      const res = await fetch("/api/inventory/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: adjusting.productId??adjusting.id, variantId:adjusting.variantId,
          locationId, quantityChange,
          reason,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Adjustment failed");

      setAdjusting(null);
      startTransition(() => router.refresh());
    } catch (err) {
      setAdjError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1C1C1E] shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Inventory</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Monitor stock levels and record adjustments</p>
          </div>
          <button onClick={() => { setAdjusting(products[0] ?? null); }}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors">
            <Plus className="w-4 h-4" />
            Adjust Stock
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Stock Value", value: formatCurrency(totalValue), color: "text-gray-900 dark:text-white" },
            { label: "Low Stock Items", value: lowStockCount, color: lowStockCount > 0 ? "text-amber-600" : "text-gray-900 dark:text-white" },
            { label: "Out of Stock", value: outOfStockCount, color: outOfStockCount > 0 ? "text-red-600" : "text-gray-900 dark:text-white" },
          ].map(s => (
            <div key={s.label} className="bg-gray-50 dark:bg-white/5 rounded-xl p-3">
              <p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
              <p className={`text-lg font-bold mt-0.5 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mt-4">
          {[
            { id: "stock", label: "Stock Overview", icon: Package },
            { id: "logs",  label: "Inventory Logs", icon: History },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                tab === t.id
                  ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10"
              }`}>
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {tab === "stock" ? (
          <StockTable inventory={inventory} onAdjust={openAdjust} />
        ) : (
          <LogsTable logs={logs} />
        )}
      </div>

      {/* Adjust Modal */}
      {adjusting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setAdjusting(null)} />
          <div className="relative bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl w-full max-w-md">

            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10">
              <div>
                <h2 className="font-bold text-gray-900 dark:text-white">Adjust Stock</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 truncate max-w-xs">{adjusting.name}</p>
              </div>
              <button onClick={() => setAdjusting(null)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleAdjust} className="p-6 space-y-4">
              {/* Current stock */}
              <div className="bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-3 flex items-center justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Current stock</span>
                <span className="font-bold text-gray-900 dark:text-white text-lg">{adjusting.stock_quantity ?? 0} {adjusting.unit || "pcs"}</span>
              </div>

              {/* Direction */}
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setDirection("add")}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-semibold text-sm transition-colors ${
                    direction === "add"
                      ? "border-green-500 bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400"
                      : "border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"
                  }`}>
                  <ArrowUpCircle className="w-4 h-4" />
                  Add Stock
                </button>
                <button type="button" onClick={() => setDirection("remove")}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-semibold text-sm transition-colors ${
                    direction === "remove"
                      ? "border-red-500 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400"
                      : "border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"
                  }`}>
                  <ArrowDownCircle className="w-4 h-4" />
                  Remove Stock
                </button>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Quantity</label>
                <input
                  type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)}
                  placeholder="Enter quantity"
                  autoFocus
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-lg font-bold focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white"
                />
              </div>

              {/* Reason */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Reason</label>
                <select value={reason} onChange={e => setReason(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white">
                  {REASONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Notes <span className="text-gray-400">(optional)</span></label>
                <input value={notes} onChange={e => setNotes(e.target.value)}
                  placeholder="e.g. Stock count on April 6, supplier delivery..."
                  className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white"
                />
              </div>

              {/* Preview */}
              {quantity && parseInt(quantity) > 0 && (
                <div className={`rounded-xl px-4 py-3 text-sm font-medium flex items-center justify-between ${
                  direction === "add" ? "bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400"
                                     : "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400"
                }`}>
                  <span>New stock after adjustment</span>
                  <span className="text-lg font-bold">
                    {Math.max(0, (adjusting.stock_quantity ?? 0) + (direction === "add" ? parseInt(quantity) : -parseInt(quantity)))} {adjusting.unit || "pcs"}
                  </span>
                </div>
              )}

              {adjError && (
                <p className="text-sm text-red-600 bg-red-50 dark:bg-red-500/10 px-3 py-2 rounded-xl">{adjError}</p>
              )}

              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setAdjusting(null)}
                  className="flex-1 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl text-sm font-bold hover:bg-gray-700 dark:hover:bg-gray-100 disabled:opacity-40 transition-colors">
                  {saving ? "Saving…" : "Save Adjustment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Stock Overview Table ────────────────────────────────────────────────────

function StockTable({ inventory, onAdjust }) {
  const [search, setSearch] = useState("");

  const filtered = inventory.filter(p =>
    !search ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="px-6 py-3 border-b border-gray-100 dark:border-white/10">
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search products..."
          className="w-full max-w-xs h-9 pl-3 pr-3 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-900"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/5">
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Product</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Cost</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Stock</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Value</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-white/5">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center text-sm text-gray-400">
                  {search ? "No products match your search" : "No tracked products found"}
                </td>
              </tr>
            ) : filtered.map(item => {
              const isOut = item.stock_quantity <= 0;
              const isLow = !isOut && item.stock_quantity <= (item.low_stock_threshold ?? 5);
              const stockValue = item.stock_quantity * item.cost_price;

              return (
                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <td className="px-6 py-3.5">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{item.name}</p>
                      {item.sku && <p className="text-xs text-gray-400 font-mono">{item.sku}</p>}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-gray-500 dark:text-gray-400">{item.categories?.name ?? "—"}</td>
                  <td className="px-4 py-3.5 text-right text-gray-700 dark:text-gray-300">{formatCurrency(item.cost_price)}</td>
                  <td className="px-4 py-3.5 text-right">
                    <span className={`font-bold text-base ${isOut ? "text-red-600" : isLow ? "text-amber-600" : "text-gray-900 dark:text-white"}`}>
                      {item.stock_quantity}
                    </span>
                    <span className="text-xs text-gray-400 ml-1">{item.unit || "pcs"}</span>
                    {item.low_stock_threshold > 0 && (
                      <p className="text-xs text-gray-400">min {item.low_stock_threshold}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right text-gray-700 dark:text-gray-300">{formatCurrency(stockValue)}</td>
                  <td className="px-4 py-3.5 text-center">
                    {isOut ? (
                      <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wide rounded-full bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400">Out</span>
                    ) : isLow ? (
                      <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wide rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 flex items-center gap-1 w-fit mx-auto">
                        <AlertTriangle className="w-2.5 h-2.5" />Low
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wide rounded-full bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400">OK</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <button onClick={() => onAdjust(item)}
                      className="px-3 py-1.5 text-xs font-semibold border border-gray-200 dark:border-white/10 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap">
                      Adjust
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Inventory Logs Table ───────────────────────────────────────────────────

function LogsTable({ logs }) {
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? logs : logs.filter(l => l.movement_type === filter);

  return (
    <div>
      {/* Filter pills */}
      <div className="flex gap-2 px-6 py-3 border-b border-gray-100 dark:border-white/10 overflow-x-auto">
        {["all", "purchase", "sale", "adjustment", "damage", "return"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`shrink-0 px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
              filter === f
                ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                : "bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/20"
            }`}>
            {f === "all" ? "All" : f}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/5">
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Product</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Change</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Before → After</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">By</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Notes</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-white/5">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center text-sm text-gray-400">
                  No inventory logs yet. Adjust stock or process sales to see logs here.
                </td>
              </tr>
            ) : filtered.map(log => {
              const colorClass = MOVEMENT_COLORS[log.movement_type] ?? MOVEMENT_COLORS.adjustment;
              const isPositive = log.quantity > 0;

              return (
                <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <td className="px-6 py-3.5">
                    <p className="font-medium text-gray-900 dark:text-white">{log.products?.name ?? "—"}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${colorClass}`}>
                      {log.movement_type}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <span className={`font-bold ${isPositive ? "text-green-600" : "text-red-600"}`}>
                      {isPositive ? "+" : ""}{log.quantity}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right text-gray-500 dark:text-gray-400 text-xs">
                    {log.quantity_before} → {log.quantity_after}
                  </td>
                  <td className="px-4 py-3.5 text-gray-500 dark:text-gray-400">
                    {log.users?.full_name ?? "System"}
                  </td>
                  <td className="px-4 py-3.5 text-gray-500 dark:text-gray-400 max-w-[160px] truncate">
                    {log.notes ?? "—"}
                  </td>
                  <td className="px-4 py-3.5 text-right text-gray-500 dark:text-gray-400 text-xs whitespace-nowrap">
                    {format(new Date(log.created_at), "MMM d, HH:mm")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
