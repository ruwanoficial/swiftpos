"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils/format";
import { format } from "date-fns";
import {
  Plus, ClipboardList, Truck, CheckCircle2, X, Search,
  ChevronDown, ChevronUp, Package, Trash2, Eye,
} from "lucide-react";

const STATUS_STYLES = {
  draft:     "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300",
  sent:      "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400",
  partial:   "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400",
  received:  "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400",
};

const STATUS_LABELS = { draft: "Draft", sent: "Sent", partial: "Partial", received: "Received", cancelled: "Cancelled" };

export default function PurchaseOrdersClient({ orders: initial, suppliers, products }) {
  const router = useRouter();
  const [orders, setOrders] = useState(initial);
  const [view, setView] = useState("list"); // list | create | detail
  const [selected, setSelected] = useState(null); // PO for detail view
  const [statusFilter, setStatusFilter] = useState("all");
  const [isPending, startTransition] = useTransition();

  const filtered = statusFilter === "all" ? orders : orders.filter(o => o.status === statusFilter);

  function openDetail(order) { setSelected(order); setView("detail"); }
  function backToList() { setSelected(null); setView("list"); startTransition(() => router.refresh()); }

  const totalPOs = orders.length;
  const pendingValue = orders.filter(o => !["received","cancelled"].includes(o.status)).reduce((s, o) => s + o.total, 0);
  const receivedThisMonth = orders.filter(o => o.status === "received" && new Date(o.received_date ?? o.updated_at) >= new Date(Date.now() - 30 * 86400000)).length;

  if (view === "create") return <CreatePOForm suppliers={suppliers} products={products} onBack={backToList} onSaved={backToList} />;
  if (view === "detail" && selected) return <PODetail order={selected} onBack={backToList} onUpdate={backToList} products={products} />;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1C1C1E] shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Purchase Orders</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Create POs, receive stock, track supplier orders</p>
          </div>
          <button onClick={() => setView("create")}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors">
            <Plus className="w-4 h-4" />
            New PO
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { label: "Total POs", value: totalPOs },
            { label: "Pending Value", value: formatCurrency(pendingValue), color: pendingValue > 0 ? "text-amber-600" : "" },
            { label: "Received (30d)", value: receivedThisMonth, color: "text-green-600" },
          ].map(s => (
            <div key={s.label} className="bg-gray-50 dark:bg-white/5 rounded-xl p-3">
              <p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
              <p className={`text-lg font-bold mt-0.5 ${s.color || "text-gray-900 dark:text-white"}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Status filter */}
        <div className="flex gap-1 overflow-x-auto">
          {["all", "draft", "sent", "partial", "received", "cancelled"].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                statusFilter === s
                  ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10"
              }`}>
              {s === "all" ? "All" : STATUS_LABELS[s]}
              {s !== "all" && ` (${orders.filter(o => o.status === s).length})`}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center mb-4">
              <ClipboardList className="w-7 h-7 text-blue-500" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">No purchase orders</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-sm">
              Create a purchase order to track what you've ordered from suppliers and receive stock when it arrives.
            </p>
            <button onClick={() => setView("create")}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 transition-colors">
              <Plus className="w-4 h-4" />
              Create first PO
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-white/5">
            {filtered.map(order => (
              <div key={order.id}
                onClick={() => openDetail(order)}
                className="px-6 py-4 hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer transition-colors">
                <div className="flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-900 dark:text-white font-mono text-sm">{order.po_number}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${STATUS_STYLES[order.status]}`}>
                        {STATUS_LABELS[order.status]}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {order.suppliers?.name ?? "No supplier"} · {order.purchase_order_items?.length ?? 0} item{(order.purchase_order_items?.length ?? 0) !== 1 ? "s" : ""}
                    </p>
                    {order.expected_date && (
                      <p className="text-xs text-gray-400 mt-0.5">Expected: {format(new Date(order.expected_date), "MMM d, yyyy")}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-gray-900 dark:text-white">{formatCurrency(order.total)}</p>
                    <p className="text-xs text-gray-400">{format(new Date(order.order_date ?? order.created_at), "MMM d, yyyy")}</p>
                  </div>
                  <Eye className="w-4 h-4 text-gray-300 dark:text-gray-600 shrink-0" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Create PO Form ────────────────────────────────────────────────────────────

function CreatePOForm({ suppliers, products, onBack, onSaved }) {
  const [supplierId, setSupplierId] = useState("");
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split("T")[0]);
  const [expectedDate, setExpectedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const filteredProducts = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase())
  );

  function addItem(product) {
    if (items.find(i => i.product_id === product.id)) return;
    setItems(prev => [...prev, {
      product_id: product.id,
      product_name: product.name,
      sku: product.sku ?? "",
      quantity_ordered: 1,
      unit_cost: product.cost_price ?? 0,
      total_cost: product.cost_price ?? 0,
    }]);
    setSearch("");
  }

  function updateItem(idx, field, value) {
    setItems(prev => prev.map((item, i) => {
      if (i !== idx) return item;
      const updated = { ...item, [field]: value };
      if (field === "quantity_ordered" || field === "unit_cost") {
        const qty = field === "quantity_ordered" ? Number(value) : Number(item.quantity_ordered);
        const cost = field === "unit_cost" ? Number(value) : Number(item.unit_cost);
        updated.total_cost = qty * cost;
      }
      return updated;
    }));
  }

  function removeItem(idx) { setItems(prev => prev.filter((_, i) => i !== idx)); }

  const subtotal = items.reduce((s, i) => s + i.total_cost, 0);

  async function handleSubmit(e) {
    e.preventDefault();
    if (items.length === 0) { setError("Add at least one item"); return; }
    setSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/purchase-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supplierId, orderDate, expectedDate, notes, items, subtotal, total: subtotal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create");
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1C1C1E] shrink-0 flex items-center gap-3">
        <button onClick={onBack} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-200">
          <ChevronDown className="w-5 h-5 rotate-90" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">New Purchase Order</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Order stock from a supplier</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
        <div className="p-6 max-w-3xl mx-auto space-y-6">
          {/* Supplier + dates */}
          <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl p-5 space-y-4">
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Order Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Supplier</label>
                <select value={supplierId} onChange={e => setSupplierId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900">
                  <option value="">No supplier selected</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Order Date</label>
                <input type="date" value={orderDate} onChange={e => setOrderDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Expected Delivery <span className="text-gray-400">(optional)</span></label>
                <input type="date" value={expectedDate} onChange={e => setExpectedDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Notes <span className="text-gray-400">(optional)</span></label>
                <input value={notes} onChange={e => setNotes(e.target.value)}
                  placeholder="e.g. Urgent, deliver to back door"
                  className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
              </div>
            </div>
          </div>

          {/* Add items */}
          <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl p-5 space-y-4">
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Items</h2>

            {/* Product search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search products to add..."
                className="w-full h-10 pl-9 pr-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
            </div>

            {/* Product dropdown */}
            {search && (
              <div className="border border-gray-200 dark:border-white/10 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                {filteredProducts.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-gray-400">No products found</p>
                ) : filteredProducts.slice(0, 8).map(p => (
                  <button key={p.id} type="button" onClick={() => addItem(p)}
                    className="w-full px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-white/5 flex items-center justify-between group transition-colors">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{p.name}</p>
                      {p.sku && <p className="text-xs text-gray-400 font-mono">{p.sku}</p>}
                    </div>
                    <span className="text-xs text-gray-400 group-hover:text-violet-600 font-medium">{formatCurrency(p.cost_price)} cost</span>
                  </button>
                ))}
              </div>
            )}

            {/* Items table */}
            {items.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-white/10">
                      <th className="text-left py-2 text-xs font-medium text-gray-500">Product</th>
                      <th className="text-right py-2 text-xs font-medium text-gray-500 w-24">Qty</th>
                      <th className="text-right py-2 text-xs font-medium text-gray-500 w-28">Unit Cost</th>
                      <th className="text-right py-2 text-xs font-medium text-gray-500 w-24">Total</th>
                      <th className="w-8"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                    {items.map((item, idx) => (
                      <tr key={item.product_id}>
                        <td className="py-2.5 pr-3">
                          <p className="font-medium text-gray-900 dark:text-white">{item.product_name}</p>
                          {item.sku && <p className="text-xs text-gray-400 font-mono">{item.sku}</p>}
                        </td>
                        <td className="py-2.5 px-2">
                          <input type="number" min="1" value={item.quantity_ordered}
                            onChange={e => updateItem(idx, "quantity_ordered", e.target.value)}
                            className="w-20 h-8 px-2 text-right rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 ml-auto block" />
                        </td>
                        <td className="py-2.5 px-2">
                          <input type="number" min="0" step="0.01" value={item.unit_cost}
                            onChange={e => updateItem(idx, "unit_cost", e.target.value)}
                            className="w-28 h-8 px-2 text-right rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 ml-auto block" />
                        </td>
                        <td className="py-2.5 px-2 text-right font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                          {formatCurrency(item.total_cost)}
                        </td>
                        <td className="py-2.5 pl-2">
                          <button type="button" onClick={() => removeItem(idx)} className="text-gray-400 hover:text-red-500 transition-colors">
                            <X className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-gray-200 dark:border-white/10">
                      <td colSpan={3} className="py-3 text-sm font-semibold text-gray-900 dark:text-white text-right pr-3">Total</td>
                      <td className="py-3 text-right font-bold text-gray-900 dark:text-white px-2">{formatCurrency(subtotal)}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}

            {items.length === 0 && !search && (
              <div className="flex flex-col items-center py-8 text-center text-gray-400">
                <Package className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm">Search above to add products</p>
              </div>
            )}
          </div>

          {error && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-500/10 px-4 py-3 rounded-xl">{error}</p>}

          <div className="flex gap-3 pb-4">
            <button type="button" onClick={onBack}
              className="flex-1 py-3 border border-gray-200 dark:border-white/10 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5">
              Cancel
            </button>
            <button type="submit" disabled={saving || items.length === 0}
              className="flex-1 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl text-sm font-bold hover:bg-gray-700 dark:hover:bg-gray-100 disabled:opacity-40 transition-colors">
              {saving ? "Creating…" : "Create Purchase Order"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

// ── PO Detail + GRN ───────────────────────────────────────────────────────────

function PODetail({ order: initial, onBack, onUpdate, products }) {
  const [order, setOrder] = useState(initial);
  const [receiving, setReceiving] = useState(false);
  const [received, setReceived] = useState(
    Object.fromEntries((initial.purchase_order_items ?? []).map(i => [i.id, i.quantity_received]))
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const canReceive = !["received", "cancelled"].includes(order.status);
  const allReceived = (order.purchase_order_items ?? []).every(i => received[i.id] >= i.quantity_ordered);

  async function handleStatusChange(status) {
    if (!confirm(`Mark this order as "${STATUS_LABELS[status]}"?`)) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/purchase-orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed");
      onUpdate();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleReceive() {
    setSaving(true);
    setError(null);
    try {
      const items = (order.purchase_order_items ?? []).map(i => ({
        id: i.id,
        product_id: products.find(p => p.name === i.product_name)?.id ?? null,
        quantity_received: Number(received[i.id]) || 0,
        quantity_ordered: i.quantity_ordered,
        quantity_previously_received: i.quantity_received,
      }));

      const res = await fetch(`/api/purchase-orders/${order.id}/receive`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      setReceiving(false);
      onUpdate();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1C1C1E] shrink-0">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={onBack} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-200">
            <ChevronDown className="w-5 h-5 rotate-90" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-gray-900 dark:text-white font-mono">{order.po_number}</h1>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${STATUS_STYLES[order.status]}`}>
                {STATUS_LABELS[order.status]}
              </span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {order.suppliers?.name ?? "No supplier"} · {format(new Date(order.order_date ?? order.created_at), "MMMM d, yyyy")}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          {order.status === "draft" && (
            <button onClick={() => handleStatusChange("sent")} disabled={saving}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 transition-colors">
              <Truck className="w-3.5 h-3.5" />
              Mark Sent
            </button>
          )}
          {canReceive && (
            <button onClick={() => setReceiving(!receiving)} disabled={saving}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                receiving
                  ? "bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300"
                  : "bg-green-600 text-white hover:bg-green-700"
              } disabled:opacity-40`}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              {receiving ? "Cancel Receive" : "Receive Stock (GRN)"}
            </button>
          )}
          {order.status !== "cancelled" && order.status !== "received" && (
            <button onClick={() => handleStatusChange("cancelled")} disabled={saving}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 disabled:opacity-40 transition-colors">
              <X className="w-3.5 h-3.5" />
              Cancel PO
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto space-y-5">
          {error && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-500/10 px-4 py-3 rounded-xl">{error}</p>}

          {/* Expected / received dates */}
          {(order.expected_date || order.received_date) && (
            <div className="flex gap-4 text-sm">
              {order.expected_date && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Expected: </span>
                  <span className="font-medium text-gray-900 dark:text-white">{format(new Date(order.expected_date), "MMM d, yyyy")}</span>
                </div>
              )}
              {order.received_date && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Received: </span>
                  <span className="font-medium text-green-600">{format(new Date(order.received_date), "MMM d, yyyy")}</span>
                </div>
              )}
            </div>
          )}

          {/* Items */}
          <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100 dark:border-white/10">
              <h2 className="font-semibold text-gray-900 dark:text-white text-sm">
                {receiving ? "Receive Stock — Enter quantities received" : "Order Items"}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ordered</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      {receiving ? "Receive Now" : "Received"}
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Unit Cost</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                  {(order.purchase_order_items ?? []).map(item => {
                    const isFullyReceived = received[item.id] >= item.quantity_ordered;
                    return (
                      <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-gray-900 dark:text-white">{item.product_name}</p>
                          {item.sku && <p className="text-xs text-gray-400 font-mono">{item.sku}</p>}
                        </td>
                        <td className="px-4 py-3.5 text-right text-gray-700 dark:text-gray-300">{item.quantity_ordered}</td>
                        <td className="px-4 py-3.5 text-right">
                          {receiving ? (
                            <input
                              type="number" min="0" max={item.quantity_ordered}
                              value={received[item.id]}
                              onChange={e => setReceived(prev => ({ ...prev, [item.id]: e.target.value }))}
                              className="w-20 h-8 px-2 text-right rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ml-auto block"
                            />
                          ) : (
                            <span className={`font-semibold ${isFullyReceived ? "text-green-600" : item.quantity_received > 0 ? "text-amber-600" : "text-gray-400"}`}>
                              {item.quantity_received}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right text-gray-700 dark:text-gray-300">{formatCurrency(item.unit_cost)}</td>
                        <td className="px-5 py-3.5 text-right font-semibold text-gray-900 dark:text-white">{formatCurrency(item.total_cost)}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                    <td colSpan={4} className="px-5 py-3.5 font-bold text-gray-900 dark:text-white text-right">Total</td>
                    <td className="px-5 py-3.5 font-bold text-gray-900 dark:text-white text-right text-base">{formatCurrency(order.total)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Receive action */}
          {receiving && (
            <div className="flex gap-3">
              <button onClick={() => setReceiving(false)}
                className="flex-1 py-3 border border-gray-200 dark:border-white/10 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleReceive} disabled={saving}
                className="flex-1 py-3 bg-green-600 text-white rounded-xl text-sm font-bold hover:bg-green-700 disabled:opacity-40 transition-colors">
                {saving ? "Saving…" : "Confirm Receive & Update Stock"}
              </button>
            </div>
          )}

          {order.notes && (
            <div className="bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-3">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Notes</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">{order.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
