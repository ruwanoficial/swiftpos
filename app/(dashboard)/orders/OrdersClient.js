"use client";

import { printLogo, printWhenReady } from "@/lib/utils/print-logo.mjs";
import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/utils/format";
import { createClient } from "@/lib/supabase/client";
import RefundModal from "@/components/pos/RefundModal";
import {
  Search, SlidersHorizontal, Download, ChevronDown,
  X, Printer, RotateCcw, ExternalLink, Loader2,
} from "lucide-react";

const STATUSES = ["all", "completed", "partially_refunded", "refunded", "voided", "cancelled"];
const METHODS  = ["all", "cash", "card", "bank_transfer", "online", "split"];

function exportCSV(orders) {
  const header = ["Order #", "Date", "Customer", "Status", "Payment", "Subtotal", "Discount", "Tax", "Total"];
  const rows = orders.map(o => [
    o.order_number,
    format(new Date(o.localDate??o.completed_at), "yyyy-MM-dd HH:mm"),
    o.customers?.name ?? "Walk-in",
    o.status,
    o.payment_method ?? "",
    o.subtotal,
    o.discount_amount ?? 0,
    o.tax_amount ?? 0,
    o.total,
  ]);
  const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url;
  a.download = `orders-${format(new Date(), "yyyy-MM-dd")}.csv`;
  a.click(); URL.revokeObjectURL(url);
}

function buildReceiptHtml(order, items, payments, shop) {
  const fmt = (v) => `Rs. ${Number(v).toLocaleString("en-LK", { minimumFractionDigits: 2 })}`;
  const taxName = shop?.tax_name ?? "Tax";
  const showTax = shop?.receipt_show_tax !== false;

  const itemRows = (items ?? []).map(item => `
    <tr>
      <td colspan="2" style="padding:4px 0 0">${item.product_name}${item.variant_name ? ` <small style="color:#888">(${item.variant_name})</small>` : ""}</td>
    </tr>
    <tr>
      <td style="color:#666;padding:0 0 4px;font-size:11px">${fmt(item.unit_price)} × ${item.quantity}</td>
      <td style="text-align:right;padding:0 0 4px">${fmt(item.total)}</td>
    </tr>
  `).join("");

  const payRows = (payments ?? []).map(p => `
    <tr>
      <td style="color:#444;text-transform:capitalize">${p.method.replace("_", " ")}</td>
      <td style="text-align:right">${fmt(p.amount)}</td>
    </tr>
  `).join("");

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Receipt ${order.order_number}</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family: 'Courier New', monospace; font-size:13px; width:80mm; padding:8mm; color:#111; }
  .center { text-align:center; }
  .bold { font-weight:bold; }
  .divider { border-top:1px dashed #bbb; margin:8px 0; }
  table { width:100%; border-collapse:collapse; }
  .total-row td { font-weight:bold; font-size:15px; padding-top:6px; border-top:1px solid #ccc; }
  @media print {
    body { width:80mm; }
    @page { margin:0; size:80mm auto; }
  }
</style>
</head>
<body>
  ${printLogo(shop,true)}
  <div class="center bold" style="font-size:16px;margin-bottom:4px">${shop?.name ?? "Receipt"}</div>
  ${shop?.address_line1 ? `<div class="center" style="font-size:11px;color:#666;margin-bottom:2px">${shop.address_line1}${shop.city ? `, ${shop.city}` : ""}</div>` : ""}
  ${shop?.phone ? `<div class="center" style="font-size:11px;color:#666">${shop.phone}</div>` : ""}
  ${shop?.receipt_header ? `<div class="center" style="font-size:11px;margin-top:4px;color:#444">${shop.receipt_header}</div>` : ""}
  <div class="divider"></div>
  <table>
    <tr><td class="bold">Order:</td><td style="text-align:right">${order.order_number}</td></tr>
    <tr><td style="color:#666;font-size:11px">${new Date(order.localDate??order.completed_at).toLocaleString("en-LK")}</td><td></td></tr>
    ${order.customers?.name ? `<tr><td style="color:#666;font-size:11px">Customer:</td><td style="text-align:right;font-size:11px;color:#666">${order.customers.name}</td></tr>` : ""}
  </table>
  <div class="divider"></div>
  <table>${itemRows}</table>
  <div class="divider"></div>
  <table>
    <tr><td style="color:#666">Subtotal</td><td style="text-align:right;color:#666">${fmt(order.subtotal)}</td></tr>
    ${Number(order.discount_amount) > 0 ? `<tr><td style="color:#666">Discount</td><td style="text-align:right;color:green">-${fmt(order.discount_amount)}</td></tr>` : ""}
    ${showTax && Number(order.tax_amount) > 0 ? `<tr><td style="color:#666">${taxName}</td><td style="text-align:right;color:#666">${fmt(order.tax_amount)}</td></tr>` : ""}
    <tr class="total-row"><td>TOTAL</td><td style="text-align:right">${fmt(order.total)}</td></tr>
  </table>
  <div class="divider"></div>
  <table>
    ${payRows}
    ${Number(order.change_amount) > 0 ? `<tr><td style="color:#666">Change</td><td style="text-align:right;color:#666">${fmt(order.change_amount)}</td></tr>` : ""}
  </table>
  ${shop?.receipt_footer ? `<div class="divider"></div><div class="center" style="font-size:11px;color:#666">${shop.receipt_footer}</div>` : ""}
  <div class="center" style="font-size:10px;color:#aaa;margin-top:12px">Powered by SwiftPOS</div>
</body>
</html>`;
}

function StatusBadge({ status }) {
  const cfg = {
    completed:           "bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400",
    refunded:            "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400",
    partially_refunded:  "bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400",
    cancelled:           "bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400",
  };
  const label = status.replace(/_/g, " ");
  return (
    <span className={`inline-block px-2.5 py-0.5 text-xs rounded-full font-medium ${cfg[status] ?? cfg.cancelled}`}>
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </span>
  );
}

function OrderPanel({ order, shop, onClose, onRefunded }) {
  const router = useRouter();
  const [items, setItems]     = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailsError,setDetailsError]=useState(false);
  const [showRefund, setShowRefund] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const supabase = createClient();
      const [{ data: itms,error:itemsError }, { data: pays,error:paymentsError }] = await Promise.all([
        supabase.from("order_items").select("*").eq("order_id", order.id).order("created_at"),
        supabase.from("payments").select("*").eq("order_id", order.id),
      ]);
      if (!cancelled) {
        setDetailsError(!!(itemsError||paymentsError));
        setItems(itms ?? []);
        setPayments(pays ?? []);
        setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [order.id]);

  function handlePrint() {
    const html = buildReceiptHtml(order, items, payments, shop);
    const win = window.open("", "_blank", "width=340,height=700");
    if (!win) { alert("Allow pop-ups to print this document."); return; }
    if(!win)return alert("Please allow a window for receipt printing.");
    win.document.write(html);
    win.document.close();
    printWhenReady(win);
  }

  const canRefund = !loading && !detailsError && ["completed","partially_refunded"].includes(order.status);

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white dark:bg-[#1C1C1E] border-l border-gray-200 dark:border-white/10 z-50 flex flex-col shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-white/10 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 shrink-0">
              <X className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-gray-900 dark:text-white">{order.order_number}</span>
                <StatusBadge status={order.status} />
              </div>
              <p className="text-xs text-gray-400 mt-0.5">{format(new Date(order.localDate??order.completed_at), "MMM d, yyyy · h:mm a")}</p>
            </div>
          </div>
          <Link href={`/orders/${order.id}`}
            className="flex items-center gap-1 text-xs font-medium text-violet-600 dark:text-violet-400 hover:opacity-70 shrink-0 ml-2">
            Full view
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {detailsError?<p role="alert" className="p-4 text-rose-500">Could not load receipt details. Reopen this order to retry.</p>:loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 text-violet-500 animate-spin" />
            </div>
          ) : (
            <>
              {/* Customer */}
              {order.customers ? (
                <div className="bg-gray-50 dark:bg-white/3 rounded-2xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">Customer</p>
                  <Link href={`/customers`}
                    className="font-semibold text-violet-600 dark:text-violet-400 text-sm hover:opacity-70">
                    {order.customers.name}
                  </Link>
                  {order.customers.phone && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{order.customers.phone}</p>
                  )}
                </div>
              ) : (
                <div className="bg-gray-50 dark:bg-white/3 rounded-2xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-1">Customer</p>
                  <p className="text-sm text-gray-400 dark:text-gray-500">Walk-in</p>
                </div>
              )}

              {/* Items */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">
                  Items · {items.length}
                </p>
                <div className="bg-white dark:bg-white/3 border border-gray-100 dark:border-white/8 rounded-2xl overflow-hidden">
                  <div className="divide-y divide-gray-50 dark:divide-white/5">
                    {items.map(item => (
                      <div key={item.id} className="flex justify-between px-4 py-3">
                        <div className="min-w-0 mr-3">
                          <p className="text-sm font-medium text-gray-900 dark:text-white leading-tight">{item.product_name}</p>
                          {item.variant_name && (
                            <p className="text-xs text-gray-400 mt-0.5">{item.variant_name}</p>
                          )}
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {formatCurrency(item.unit_price)} × {item.quantity}
                            {Number(item.discount_amount) > 0 && (
                              <span className="ml-1.5 text-green-600 dark:text-green-400">−{formatCurrency(item.discount_amount)}</span>
                            )}
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                          {formatCurrency(item.total)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Totals */}
                  <div className="bg-gray-50 dark:bg-white/3 border-t border-gray-100 dark:border-white/8 px-4 py-3 space-y-1.5">
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span>
                    </div>
                    {Number(order.discount_amount) > 0 && (
                      <div className="flex justify-between text-xs text-green-600 dark:text-green-400">
                        <span>Discount</span><span>−{formatCurrency(order.discount_amount)}</span>
                      </div>
                    )}
                    {Number(order.tax_amount) > 0 && (
                      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span>Tax</span><span>{formatCurrency(order.tax_amount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-gray-900 dark:text-white text-sm pt-1.5 border-t border-gray-200 dark:border-white/10 mt-1">
                      <span>Total</span><span>{formatCurrency(order.total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment */}
              {payments.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">Payment</p>
                  <div className="bg-white dark:bg-white/3 border border-gray-100 dark:border-white/8 rounded-2xl divide-y divide-gray-50 dark:divide-white/5">
                    {payments.map(p => (
                      <div key={p.id} className="flex justify-between px-4 py-3 text-sm">
                        <span className="text-gray-600 dark:text-gray-300 capitalize">
                          {p.method === "cash" ? "💵" : p.method === "card" ? "💳" : p.method === "bank_transfer" ? "🏦" : "📱"}
                          {" "}{p.method.replace("_", " ")}
                        </span>
                        <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(p.amount)}</span>
                      </div>
                    ))}
                    {Number(order.change_amount) > 0 && (
                      <div className="flex justify-between px-4 py-2.5 text-xs text-gray-400 dark:text-gray-500">
                        <span>Change given</span><span>{formatCurrency(order.change_amount)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Notes */}
              {order.notes && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">Notes</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 rounded-xl p-3">
                    {order.notes}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 pb-5 pt-3 border-t border-gray-100 dark:border-white/10 shrink-0 flex gap-2">
          {canRefund && (
            <button onClick={() => setShowRefund(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors">
              <RotateCcw className="w-4 h-4" />
              Refund
            </button>
          )}
          <button onClick={handlePrint} disabled={loading||detailsError}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors">
            <Printer className="w-4 h-4" />
            Print Receipt
          </button>
        </div>
      </div>

      {showRefund && (
        <RefundModal
          order={order}
          items={items}
          onClose={() => setShowRefund(false)}
          onRefunded={() => {
            setShowRefund(false);
            onRefunded();
            onClose();
            router.refresh();
          }}
        />
      )}
    </>
  );
}

export default function OrdersClient({ orders, shop }) {
  const refresh=useRouter();
  useEffect(()=>{const reload=()=>refresh.refresh();window.addEventListener("focus",reload);return ()=>window.removeEventListener("focus",reload)},[refresh]);
  const [search, setSearch]       = useState("");
  const [status, setStatus]       = useState("all");
  const [method, setMethod]       = useState("all");
  const [dateFrom, setDateFrom]   = useState("");
  const [dateTo, setDateTo]       = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    if (!selectedOrder) return;
    function onKey(e) { if (e.key === "Escape") setSelectedOrder(null); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedOrder]);

  const filtered = useMemo(() => {
    return orders.filter(o => {
      if (search) {
        const q = search.toLowerCase();
        if (!o.order_number?.toLowerCase().includes(q) && !o.customers?.name?.toLowerCase().includes(q)) return false;
      }
      if (status !== "all" && o.status !== status) return false;
      if (method !== "all" && o.payment_method !== method) return false;
      const day=o.localDate.slice(0,10);
      if((dateFrom&&day<dateFrom)||(dateTo&&day>dateTo))return false;
      return true;
    });
  }, [orders, search, status, method, dateFrom, dateTo]);

  const totalRevenue = filtered.filter(o=>["completed","partially_refunded"].includes(o.status)).reduce((s, o) => s + Number(o.total)-Number(o.refund_amount??0), 0);
  const hasFilters = search || status !== "all" || method !== "all" || dateFrom || dateTo;

  return (
    <div className="p-6 max-w-7xl mx-auto flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Orders</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {filtered.length} orders · {formatCurrency(totalRevenue)}
          </p>
        </div>
        <button onClick={() => exportCSV(filtered)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold border border-gray-200 dark:border-white/10 rounded-xl bg-white dark:bg-white/5 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors">
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Search + filters */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by order # or customer…"
              className="w-full h-10 pl-9 pr-4 rounded-xl text-sm border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="relative">
            <select value={status} onChange={e => setStatus(e.target.value)}
              className="h-10 pl-3 pr-8 rounded-xl text-sm border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500 appearance-none cursor-pointer">
              {STATUSES.map(s => (
                <option key={s} value={s}>
                  {s === "all" ? "All statuses" : s.replace(/_/g, " ").charAt(0).toUpperCase() + s.replace(/_/g, " ").slice(1)}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
          </div>

          <button onClick={() => setShowFilters(f => !f)}
            className={`flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-medium border transition-colors ${
              showFilters || hasFilters
                ? "bg-violet-50 dark:bg-violet-500/15 border-violet-300 dark:border-violet-500/40 text-violet-700 dark:text-violet-300"
                : "border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/10"
            }`}>
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {hasFilters && <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />}
          </button>
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-3 p-4 bg-gray-50 dark:bg-white/3 border border-gray-200 dark:border-white/10 rounded-2xl">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Payment method</label>
              <div className="relative">
                <select value={method} onChange={e => setMethod(e.target.value)}
                  className="h-9 pl-3 pr-8 rounded-lg text-sm border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500 appearance-none">
                  {METHODS.map(m => <option key={m} value={m}>{m === "all" ? "All methods" : m.replace("_", " ")}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">From date</label>
              <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                className="h-9 px-3 rounded-lg text-sm border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">To date</label>
              <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
                className="h-9 px-3 rounded-lg text-sm border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
            {hasFilters && (
              <div className="flex items-end">
                <button onClick={() => { setSearch(""); setStatus("all"); setMethod("all"); setDateFrom(""); setDateTo(""); }}
                  className="h-9 px-4 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                  Clear all
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-50 dark:bg-white/3 border-b border-gray-200 dark:border-white/10">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Order</th>
                <th className="px-5 py-3.5 font-semibold">Date</th>
                <th className="px-5 py-3.5 font-semibold">Customer</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Payment</th>
                <th className="px-5 py-3.5 font-semibold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-white/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-gray-400 dark:text-gray-600">
                    {hasFilters ? "No orders match your filters." : "No orders yet."}
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className={`cursor-pointer transition-colors ${
                      selectedOrder?.id === order.id
                        ? "bg-violet-50 dark:bg-violet-500/10"
                        : "hover:bg-gray-50 dark:hover:bg-white/3"
                    }`}>
                    <td className="px-5 py-3.5 font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                      {order.order_number}
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {format(new Date(order.localDate??order.completed_at), "MMM d, yyyy · HH:mm")}
                    </td>
                    <td className="px-5 py-3.5 text-gray-700 dark:text-gray-300">
                      {order.customers?.name ?? <span className="text-gray-400">Walk-in</span>}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400 capitalize">
                      {order.payment_method?.replace("_", " ") ?? "—"}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-gray-900 dark:text-white text-right whitespace-nowrap">
                      {formatCurrency(order.total)}
                      {Number(order.refund_amount)>0&&<small className="block text-rose-500">Refunded {formatCurrency(order.refund_amount)}</small>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order detail panel */}
      {selectedOrder && (
        <OrderPanel
          order={selectedOrder}
          shop={shop}
          onClose={() => setSelectedOrder(null)}
          onRefunded={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}
