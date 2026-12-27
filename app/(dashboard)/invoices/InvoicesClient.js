"use client";

import {printLogo} from "@/lib/utils/print-logo.mjs";
import { useState, useMemo } from "react";
import {
  Plus, Search, Trash2, Send, CheckCircle, Printer,
  Edit3, FileText, ChevronLeft, AlertCircle, DollarSign,
} from "lucide-react";
import { format, addDays, isPast, isToday } from "date-fns";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmtAmt = (n) => `Rs. ${Number(n ?? 0).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const STATUS = {
  draft:     { label: "Draft",     color: "bg-gray-100 text-gray-600",       dot: "#9CA3AF" },
  sent:      { label: "Sent",      color: "bg-blue-100 text-blue-700",        dot: "#3B82F6" },
  paid:      { label: "Paid",      color: "bg-emerald-100 text-emerald-700",  dot: "#10B981" },
  overdue:   { label: "Overdue",   color: "bg-red-100 text-red-600",          dot: "#EF4444" },
  cancelled: { label: "Cancelled", color: "bg-gray-100 text-gray-400",        dot: "#D1D5DB" },
  void:      { label: "Void",      color: "bg-gray-100 text-gray-400",        dot: "#D1D5DB" },
};

function StatusBadge({ status, dueDate }) {
  const effectiveStatus = status === "sent" && dueDate && isPast(new Date(dueDate)) && !isToday(new Date(dueDate)) ? "overdue" : status;
  const s = STATUS[effectiveStatus] ?? STATUS.draft;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${s.color}`}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: s.dot }} />
      {s.label}
    </span>
  );
}

function calcTotals(items, taxRate, discountAmount) {
  const subtotal = items.reduce((s, i) => {
    const disc = 1 - (parseFloat(i.discount_pct ?? 0) / 100);
    return s + parseFloat(i.quantity || 0) * parseFloat(i.unit_price || 0) * disc;
  }, 0);
  const afterDiscount = Math.max(0, subtotal - parseFloat(discountAmount || 0));
  const taxAmount = (afterDiscount * parseFloat(taxRate || 0)) / 100;
  const total = afterDiscount + taxAmount;
  return { subtotal, taxAmount, total };
}

// ─── Print ────────────────────────────────────────────────────────────────────

function printDocument(inv, shop) {
  const items = inv.invoice_items ?? [];
  const { subtotal, taxAmount, total } = calcTotals(items, inv.tax_rate, inv.discount_amount);
  const isPaid = inv.status === "paid";

  const html = `<!DOCTYPE html><html>
<head>
<meta charset="utf-8"/>
<title>Invoice ${inv.invoice_number}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; color: #1a1a2e; background: #fff; }
  .page { max-width: 800px; margin: 0 auto; padding: 48px; position:relative; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 48px; }
  .shop-logo { width: 64px; height: 64px; object-fit: contain; border-radius: 12px; }
  .shop-initial { width: 64px; height: 64px; border-radius: 12px; background: linear-gradient(135deg,#0EA5E9,#0369A1); display:flex; align-items:center; justify-content:center; color:#fff; font-size:28px; font-weight:800; }
  .shop-name { font-size: 22px; font-weight: 800; color: #1a1a2e; margin-top:10px; }
  .shop-sub { font-size: 12px; color: #6b7280; margin-top: 4px; line-height: 1.6; }
  .doc-badge { text-align: right; }
  .doc-type { font-size: 36px; font-weight: 900; color: #0369A1; letter-spacing: -1px; text-transform: uppercase; }
  .doc-number { font-size: 14px; color: #6b7280; margin-top: 4px; font-family: monospace; }
  .meta-row { display: flex; gap: 32px; background: #F0F7FF; border-radius: 12px; padding: 20px 24px; margin-bottom: 32px; }
  .meta-block { flex: 1; }
  .meta-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #0369A1; margin-bottom: 6px; }
  .meta-value { font-size: 14px; color: #1a1a2e; font-weight: 500; }
  .meta-sub { font-size: 12px; color: #6b7280; margin-top: 2px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
  thead tr { background: #0369A1; }
  thead th { padding: 12px 16px; text-align: left; font-size: 11px; font-weight: 700; color: white; text-transform: uppercase; letter-spacing: 0.06em; }
  thead th:last-child { text-align: right; }
  tbody tr { border-bottom: 1px solid #F3F4F6; }
  tbody tr:nth-child(even) { background: #FAFAFA; }
  tbody td { padding: 14px 16px; font-size: 13px; color: #374151; vertical-align: top; }
  tbody td:last-child { text-align: right; font-weight: 600; color: #1a1a2e; }
  .item-name { font-weight: 600; color: #1a1a2e; }
  .item-desc { font-size: 11px; color: #9CA3AF; margin-top: 2px; }
  .totals { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; margin-bottom: 32px; }
  .total-row { display: flex; gap: 48px; font-size: 13px; }
  .total-label { color: #6b7280; min-width: 140px; text-align: right; }
  .total-value { min-width: 100px; text-align: right; color: #1a1a2e; }
  .total-grand { display: flex; gap: 48px; background: #0369A1; border-radius: 10px; padding: 14px 20px; margin-top: 4px; }
  .total-grand .total-label { color: rgba(255,255,255,0.8); font-weight: 700; }
  .total-grand .total-value { color: white; font-size: 18px; font-weight: 900; }
  .amount-due { display: flex; gap: 48px; background: ${isPaid ? "#ECFDF5" : "#FEF2F2"}; border: 2px solid ${isPaid ? "#10B981" : "#EF4444"}; border-radius: 10px; padding: 12px 20px; margin-top: 8px; }
  .amount-due .label { color: ${isPaid ? "#065F46" : "#991B1B"}; font-weight: 700; min-width: 140px; text-align: right; }
  .amount-due .value { color: ${isPaid ? "#065F46" : "#991B1B"}; font-size: 16px; font-weight: 900; min-width: 100px; text-align: right; }
  .stamp { position: absolute; top: 180px; right: 80px; border: 4px solid; border-radius: 8px; padding: 8px 20px; font-size: 22px; font-weight: 900; text-transform: uppercase; letter-spacing: 3px; transform: rotate(-15deg); opacity: 0.2; }
  .stamp-paid { border-color: #10B981; color: #10B981; }
  .footer { display: flex; gap: 32px; margin-top: 24px; }
  .footer-block { flex: 1; }
  .footer-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #0369A1; margin-bottom: 8px; }
  .footer-text { font-size: 12px; color: #6b7280; line-height: 1.7; }
  @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
</style>
</head>
<body>
<div class="page">
  ${isPaid ? '<div class="stamp stamp-paid">Paid</div>' : ""}

  <div class="header">
    <div class="shop-info">
      ${shop?.logo_url
        ? printLogo(shop)
        : `<div class="shop-initial">${(shop?.name?.[0] ?? "C").toUpperCase()}</div>`}
      <div class="shop-name">${shop?.name ?? "Your Shop"}</div>
      <div class="shop-sub">
        ${shop?.address_line1 ? shop.address_line1 + "<br/>" : ""}
        ${shop?.city ? shop.city + ", " : ""}${shop?.country ?? "Sri Lanka"}<br/>
        ${shop?.phone ? "Tel: " + shop.phone + " &nbsp;|&nbsp; " : ""}${shop?.email ?? ""}
      </div>
    </div>
    <div class="doc-badge">
      <div class="doc-type">Invoice</div>
      <div class="doc-number"># ${inv.invoice_number}</div>
    </div>
  </div>

  <div class="meta-row">
    <div class="meta-block">
      <div class="meta-label">Bill To</div>
      <div class="meta-value">${inv.customer_name}</div>
      ${inv.customer_email ? `<div class="meta-sub">${inv.customer_email}</div>` : ""}
      ${inv.customer_phone ? `<div class="meta-sub">${inv.customer_phone}</div>` : ""}
      ${inv.customer_address ? `<div class="meta-sub">${inv.customer_address}</div>` : ""}
    </div>
    <div class="meta-block">
      <div class="meta-label">Issue Date</div>
      <div class="meta-value">${inv.issue_date}</div>
    </div>
    ${inv.due_date ? `<div class="meta-block"><div class="meta-label">Due Date</div><div class="meta-value" style="color:${isPast(new Date(inv.due_date)) && !isPaid ? '#EF4444':'#1a1a2e'}">${inv.due_date}</div></div>` : ""}
    ${inv.paid_date ? `<div class="meta-block"><div class="meta-label">Paid On</div><div class="meta-value" style="color:#10B981">${inv.paid_date}</div></div>` : ""}
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:40%">Description</th>
        <th style="text-align:right">Qty</th>
        <th style="text-align:right">Unit Price</th>
        <th style="text-align:right">Disc %</th>
        <th style="text-align:right">Total</th>
      </tr>
    </thead>
    <tbody>
      ${items.sort((a,b)=>a.sort_order-b.sort_order).map(item => `
      <tr>
        <td><div class="item-name">${item.name}</div>${item.description ? `<div class="item-desc">${item.description}</div>` : ""}</td>
        <td style="text-align:right">${item.quantity}</td>
        <td style="text-align:right">Rs. ${Number(item.unit_price).toLocaleString("en-LK",{minimumFractionDigits:2})}</td>
        <td style="text-align:right">${item.discount_pct > 0 ? item.discount_pct + "%" : "—"}</td>
        <td>Rs. ${Number(item.line_total).toLocaleString("en-LK",{minimumFractionDigits:2})}</td>
      </tr>`).join("")}
    </tbody>
  </table>

  <div class="totals">
    <div class="total-row"><span class="total-label">Subtotal</span><span class="total-value">Rs. ${Number(subtotal).toLocaleString("en-LK",{minimumFractionDigits:2})}</span></div>
    ${parseFloat(inv.discount_amount)>0 ? `<div class="total-row"><span class="total-label">Discount</span><span class="total-value" style="color:#EF4444">− Rs. ${Number(inv.discount_amount).toLocaleString("en-LK",{minimumFractionDigits:2})}</span></div>` : ""}
    ${parseFloat(inv.tax_rate)>0 ? `<div class="total-row"><span class="total-label">${shop?.tax_name ?? "Tax"} (${inv.tax_rate}%)</span><span class="total-value">Rs. ${Number(taxAmount).toLocaleString("en-LK",{minimumFractionDigits:2})}</span></div>` : ""}
    <div class="total-grand"><span class="total-label">Total</span><span class="total-value">Rs. ${Number(total).toLocaleString("en-LK",{minimumFractionDigits:2})}</span></div>
    ${parseFloat(inv.amount_paid)>0 ? `<div class="total-row"><span class="total-label">Amount Paid</span><span class="total-value" style="color:#10B981">Rs. ${Number(inv.amount_paid).toLocaleString("en-LK",{minimumFractionDigits:2})}</span></div>` : ""}
    <div class="amount-due"><span class="label">${isPaid ? "✓ Paid in Full" : "Amount Due"}</span><span class="value">Rs. ${Number(inv.amount_due ?? inv.total).toLocaleString("en-LK",{minimumFractionDigits:2})}</span></div>
  </div>

  ${inv.notes || inv.terms ? `<div class="footer">
    ${inv.notes ? `<div class="footer-block"><div class="footer-label">Notes</div><div class="footer-text">${inv.notes}</div></div>` : ""}
    ${inv.terms ? `<div class="footer-block"><div class="footer-label">Payment Terms</div><div class="footer-text">${inv.terms}</div></div>` : ""}
  </div>` : ""}

  <div style="margin-top:48px;border-top:1px solid #E5E7EB;padding-top:16px;text-align:center;font-size:11px;color:#9CA3AF;">
    Generated by SwiftPOS &nbsp;·&nbsp; ${new Date().toLocaleDateString("en-LK")}
  </div>
</div>
<script>window.onload=()=>{window.print();}</script>
</body></html>`;

  const w = window.open("", "_blank", "width=900,height=700");
    if (!w) { alert("Allow pop-ups to print this document."); return; }
  w.document.write(html);
  w.document.close();
}

// ─── Mark Paid Modal ──────────────────────────────────────────────────────────

function MarkPaidModal({ invoice, onClose, onPaid }) {
  const [amountPaid, setAmountPaid] = useState(invoice.amount_due ?? invoice.total);
  const [paidDate, setPaidDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [method, setMethod] = useState("cash");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch(`/api/invoices/${invoice.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_paid", amount_paid: amountPaid, paid_date: paidDate, payment_method: method }),
    });
    const json = await res.json();
    if (res.ok) onPaid(json.invoice);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Record Payment</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="bg-sky-50 rounded-xl p-3 text-sm">
            <p className="text-sky-600 font-semibold">{invoice.invoice_number}</p>
            <p className="text-2xl font-black text-sky-800 mt-0.5">{fmtAmt(invoice.total)}</p>
            <p className="text-sky-500 text-xs mt-0.5">Amount due: {fmtAmt(invoice.amount_due)}</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Amount Paid (Rs.)</label>
            <input type="number" min="0" step="0.01" value={amountPaid} onChange={e => setAmountPaid(e.target.value)} required
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Payment Date</label>
            <input type="date" value={paidDate} onChange={e => setPaidDate(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Method</label>
            <select value={method} onChange={e => setMethod(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400">
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
              <option value="online">Online</option>
            </select>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 text-sm bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 px-4 py-2.5 text-sm bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50">
              {saving ? "Saving…" : "Record Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Invoice Editor ───────────────────────────────────────────────────────────

function ItemRow({ item, idx, products, onChange, onRemove }) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [productSearch, setProductSearch] = useState("");

  const suggestions = useMemo(() => {
    if (!productSearch) return [];
    return products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase())).slice(0, 6);
  }, [productSearch, products]);

  const lineTotal = parseFloat(item.quantity || 0) * parseFloat(item.unit_price || 0) * (1 - parseFloat(item.discount_pct || 0) / 100);

  return (
    <div className="grid grid-cols-[2fr_1fr_1fr_80px_100px_32px] gap-2 items-start">
      <div className="relative">
        <input
          value={item.name}
          onChange={e => { onChange({ ...item, name: e.target.value }); setProductSearch(e.target.value); setShowSuggestions(true); }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          placeholder="Item description…"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
        />
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
            {suggestions.map(p => (
              <button key={p.id} type="button" onMouseDown={() => {
                onChange({ ...item, name: p.name, unit_price: p.selling_price ?? 0, product_id: p.id });
                setShowSuggestions(false);
              }} className="w-full px-3 py-2.5 text-left text-sm hover:bg-sky-50 flex justify-between">
                <span className="font-medium">{p.name}</span>
                <span className="text-gray-400 text-xs">{fmtAmt(p.selling_price)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <input type="number" min="0.001" step="0.001" value={item.quantity} onChange={e => onChange({ ...item, quantity: e.target.value })}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-right focus:outline-none focus:ring-2 focus:ring-sky-400" />
      <input type="number" min="0" step="0.01" value={item.unit_price} onChange={e => onChange({ ...item, unit_price: e.target.value })}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-right focus:outline-none focus:ring-2 focus:ring-sky-400" />
      <input type="number" min="0" max="100" step="0.1" value={item.discount_pct ?? 0} onChange={e => onChange({ ...item, discount_pct: e.target.value })}
        className="border border-gray-200 rounded-lg px-2 py-2 text-sm text-right focus:outline-none focus:ring-2 focus:ring-sky-400" />
      <div className="border border-gray-100 bg-gray-50 rounded-lg px-3 py-2 text-sm text-right font-semibold text-gray-800">
        {fmtAmt(lineTotal)}
      </div>
      <button type="button" onClick={onRemove} className="p-1.5 text-gray-300 hover:text-red-500 transition-colors mt-1.5">
        <Trash2 size={15} />
      </button>
    </div>
  );
}

function X({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function InvoiceEditor({ invoice, shop, customers, products, onSave, onClose }) {
  const [editing, setEditing] = useState(!invoice);
  const [doc, setDoc] = useState(invoice ?? {
    invoice_number: "INV-NEW",
    customer_name: "", customer_email: "", customer_phone: "", customer_address: "",
    issue_date: format(new Date(), "yyyy-MM-dd"),
    due_date: format(addDays(new Date(), 30), "yyyy-MM-dd"),
    status: "draft",
    tax_rate: shop?.tax_rate ?? 0,
    discount_amount: 0,
    notes: "",
    terms: "Payment is due within the specified period. Late payments may incur additional charges.",
    invoice_items: [],
    amount_paid: 0,
    amount_due: 0,
  });
  const [items, setItems] = useState(
    (invoice?.invoice_items ?? []).sort((a, b) => a.sort_order - b.sort_order).map(i => ({ ...i }))
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showPaid, setShowPaid] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const [showCustSugg, setShowCustSugg] = useState(false);
  const [actionLoading, setActionLoading] = useState("");

  const custSuggs = useMemo(() =>
    customers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase())).slice(0, 5),
    [customers, customerSearch]
  );

  const { subtotal, taxAmount, total } = calcTotals(items, doc.tax_rate, doc.discount_amount);
  const isNew = !invoice;
  const canEdit = !doc.id || ["draft", "sent"].includes(doc.status);
  const set = (k, v) => setDoc(prev => ({ ...prev, [k]: v }));

  const addItem = () => setItems(prev => [...prev, {
    id: crypto.randomUUID(), name: "", description: "", quantity: 1, unit_price: 0, discount_pct: 0, product_id: null,
  }]);

  const handleSave = async () => {
    if (!doc.customer_name) { setError("Customer name is required"); return; }
    if (items.length === 0) { setError("Add at least one item"); return; }
    setSaving(true); setError("");
    try {
      const payload = { ...doc, items };
      const res = await fetch(isNew ? "/api/invoices" : `/api/invoices/${invoice.id}`, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error); return; }
      onSave(json.invoice, isNew ? "created" : "updated");
      setEditing(false);
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleAction = async (status) => {
    setActionLoading(status);
    const res = await fetch(`/api/invoices/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (res.ok) onSave(json.invoice, "updated");
    setActionLoading("");
  };

  const isOverdue = doc.status === "sent" && doc.due_date && isPast(new Date(doc.due_date)) && !isToday(new Date(doc.due_date));

  return (
    <div className="fixed inset-0 bg-gray-100 z-50 overflow-y-auto">
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><ChevronLeft size={18} /></button>
          <div>
            <h2 className="font-bold text-gray-900 text-sm">{isNew ? "New Invoice" : doc.invoice_number}</h2>
            {!isNew && <StatusBadge status={doc.status} dueDate={doc.due_date} />}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {error && <p className="text-xs text-red-500">{error}</p>}
          {!isNew && !editing && canEdit && (
            <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg">
              <Edit3 size={14} /> Edit
            </button>
          )}
          {!isNew && doc.status === "draft" && (
            <button onClick={() => handleAction("sent")} disabled={!!actionLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded-lg">
              <Send size={14} /> Mark Sent
            </button>
          )}
          {!isNew && ["sent", "overdue"].includes(doc.status) && (
            <button onClick={() => setShowPaid(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg">
              <DollarSign size={14} /> Record Payment
            </button>
          )}
          {isOverdue && (
            <span className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-600 rounded-lg text-xs font-semibold">
              <AlertCircle size={12} /> Overdue
            </span>
          )}
          {!isNew && (
            <button onClick={() => printDocument(doc, shop)} className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-gray-800 text-white hover:bg-gray-900 rounded-lg">
              <Printer size={14} /> Print / PDF
            </button>
          )}
          {(editing || isNew) && (
            <>
              {!isNew && <button onClick={() => setEditing(false)} className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>}
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-4 py-1.5 text-sm bg-sky-600 text-white hover:bg-sky-700 rounded-lg disabled:opacity-50">
                {saving ? "Saving…" : (isNew ? "Create Invoice" : "Save Changes")}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-sky-500 to-blue-600" />
          <div className="p-8">

            {/* Shop + title */}
            <div className="flex justify-between items-start mb-8">
              <div>
                {shop?.logo_url
                  ? <img src={shop.logo_url} alt="logo" className="h-14 w-14 rounded-xl object-contain mb-2" />
                  : <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white text-2xl font-black mb-2">{(shop?.name?.[0] ?? "C").toUpperCase()}</div>
                }
                <p className="font-bold text-gray-900 text-lg">{shop?.name ?? "Your Shop"}</p>
                <p className="text-xs text-gray-400 mt-0.5">{shop?.address_line1}{shop?.city ? `, ${shop.city}` : ""}</p>
                <p className="text-xs text-gray-400">{shop?.phone}{shop?.email ? ` · ${shop.email}` : ""}</p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-black text-sky-600 tracking-tight uppercase">Invoice</p>
                <p className="text-sm text-gray-400 font-mono mt-1"># {doc.invoice_number}</p>
                {!isNew && <StatusBadge status={doc.status} dueDate={doc.due_date} />}
              </div>
            </div>

            {/* Meta */}
            <div className="grid grid-cols-3 gap-4 p-5 bg-sky-50/60 rounded-2xl mb-8">
              <div className="col-span-2">
                <p className="text-[10px] font-bold text-sky-600 uppercase tracking-widest mb-2">Bill To</p>
                {editing || isNew ? (
                  <div className="space-y-2">
                    <div className="relative">
                      <input value={doc.customer_name}
                        onChange={e => { set("customer_name", e.target.value); setCustomerSearch(e.target.value); setShowCustSugg(true); }}
                        onFocus={() => setShowCustSugg(true)}
                        onBlur={() => setTimeout(() => setShowCustSugg(false), 150)}
                        placeholder="Customer name *"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
                      {showCustSugg && custSuggs.length > 0 && (
                        <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                          {custSuggs.map(c => (
                            <button key={c.id} type="button" onMouseDown={() => {
                              setDoc(p => ({ ...p, customer_id: c.id, customer_name: c.name, customer_email: c.email ?? "", customer_phone: c.phone ?? "", customer_address: c.address ?? "" }));
                              setShowCustSugg(false);
                            }} className="w-full px-3 py-2.5 text-left text-sm hover:bg-sky-50 flex justify-between">
                              <span className="font-medium">{c.name}</span>
                              <span className="text-gray-400 text-xs">{c.phone}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input value={doc.customer_email ?? ""} onChange={e => set("customer_email", e.target.value)} placeholder="Email" className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
                      <input value={doc.customer_phone ?? ""} onChange={e => set("customer_phone", e.target.value)} placeholder="Phone" className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
                    </div>
                    <input value={doc.customer_address ?? ""} onChange={e => set("customer_address", e.target.value)} placeholder="Address" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
                  </div>
                ) : (
                  <div>
                    <p className="font-semibold text-gray-900">{doc.customer_name}</p>
                    {doc.customer_email && <p className="text-sm text-gray-500">{doc.customer_email}</p>}
                    {doc.customer_phone && <p className="text-sm text-gray-500">{doc.customer_phone}</p>}
                    {doc.customer_address && <p className="text-sm text-gray-500">{doc.customer_address}</p>}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-[10px] font-bold text-sky-600 uppercase tracking-widest mb-1">Issue Date</p>
                  {editing || isNew
                    ? <input type="date" value={doc.issue_date} onChange={e => set("issue_date", e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-sky-400" />
                    : <p className="text-sm font-medium text-gray-800">{doc.issue_date}</p>}
                </div>
                <div>
                  <p className="text-[10px] font-bold text-sky-600 uppercase tracking-widest mb-1">Due Date</p>
                  {editing || isNew
                    ? <input type="date" value={doc.due_date ?? ""} onChange={e => set("due_date", e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-sky-400" />
                    : <p className={`text-sm font-medium ${isOverdue ? "text-red-600" : "text-gray-800"}`}>{doc.due_date ?? "—"}</p>}
                </div>
                {doc.paid_date && (
                  <div>
                    <p className="text-[10px] font-bold text-sky-600 uppercase tracking-widest mb-1">Paid On</p>
                    <p className="text-sm font-medium text-emerald-700">{doc.paid_date}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Items */}
            <div className="mb-6">
              <div className="grid grid-cols-[2fr_1fr_1fr_80px_100px_32px] gap-2 mb-2">
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-1">Description</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right px-1">Qty</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right px-1">Unit Price</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right px-1">Disc %</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right px-1">Total</p>
                <div />
              </div>
              <div className="space-y-2">
                {editing || isNew ? (
                  <>
                    {items.map((item, idx) => (
                      <ItemRow key={item.id ?? idx} item={item} idx={idx} products={products}
                        onChange={u => setItems(prev => prev.map((i, j) => j === idx ? u : i))}
                        onRemove={() => setItems(prev => prev.filter((_, j) => j !== idx))} />
                    ))}
                    <button onClick={addItem} type="button" className="flex items-center gap-2 text-sm text-sky-600 hover:text-sky-800 mt-2 px-1">
                      <Plus size={15} /> Add line item
                    </button>
                  </>
                ) : (
                  (doc.invoice_items ?? []).sort((a, b) => a.sort_order - b.sort_order).map((item, idx) => (
                    <div key={idx} className="grid grid-cols-[2fr_1fr_1fr_80px_100px_32px] gap-2 py-3 border-b border-gray-50">
                      <div>
                        <p className="text-sm font-medium text-gray-800">{item.name}</p>
                        {item.description && <p className="text-xs text-gray-400">{item.description}</p>}
                      </div>
                      <p className="text-sm text-right text-gray-600">{item.quantity}</p>
                      <p className="text-sm text-right text-gray-600">{fmtAmt(item.unit_price)}</p>
                      <p className="text-sm text-right text-gray-400">{item.discount_pct > 0 ? `${item.discount_pct}%` : "—"}</p>
                      <p className="text-sm text-right font-semibold text-gray-800">{fmtAmt(item.line_total)}</p>
                      <div />
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-80 space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span><span className="font-medium">{fmtAmt(subtotal)}</span>
                </div>
                {editing || isNew ? (
                  <>
                    <div className="flex items-center justify-between text-sm text-gray-600 gap-2">
                      <label>Discount (Rs.)</label>
                      <input type="number" min="0" step="0.01" value={doc.discount_amount} onChange={e => set("discount_amount", e.target.value)}
                        className="w-28 border border-gray-200 rounded-lg px-2 py-1 text-sm text-right focus:outline-none focus:ring-2 focus:ring-sky-400" />
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600 gap-2">
                      <label>{shop?.tax_name ?? "Tax"} %</label>
                      <input type="number" min="0" max="100" step="0.1" value={doc.tax_rate} onChange={e => set("tax_rate", e.target.value)}
                        className="w-28 border border-gray-200 rounded-lg px-2 py-1 text-sm text-right focus:outline-none focus:ring-2 focus:ring-sky-400" />
                    </div>
                  </>
                ) : (
                  <>
                    {parseFloat(doc.discount_amount) > 0 && (
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Discount</span><span className="font-medium text-red-500">− {fmtAmt(doc.discount_amount)}</span>
                      </div>
                    )}
                    {parseFloat(doc.tax_rate) > 0 && (
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>{shop?.tax_name ?? "Tax"} ({doc.tax_rate}%)</span><span className="font-medium">{fmtAmt(taxAmount)}</span>
                      </div>
                    )}
                  </>
                )}
                <div className="flex justify-between font-bold text-base bg-sky-600 text-white px-4 py-3 rounded-xl">
                  <span>Total</span><span>{fmtAmt(total)}</span>
                </div>
                {parseFloat(doc.amount_paid) > 0 && (
                  <div className="flex justify-between text-sm text-emerald-600 font-medium">
                    <span>Amount Paid</span><span>{fmtAmt(doc.amount_paid)}</span>
                  </div>
                )}
                {!isNew && (
                  <div className={`flex justify-between font-bold text-sm px-4 py-3 rounded-xl border-2 ${doc.status === "paid" ? "bg-emerald-50 border-emerald-300 text-emerald-700" : "bg-red-50 border-red-200 text-red-700"}`}>
                    <span>{doc.status === "paid" ? "✓ Paid in Full" : "Amount Due"}</span>
                    <span>{fmtAmt(doc.amount_due ?? total)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Notes + Terms */}
            <div className="grid grid-cols-2 gap-6 mt-8 pt-6 border-t border-gray-100">
              <div>
                <p className="text-[10px] font-bold text-sky-600 uppercase tracking-widest mb-2">Notes</p>
                {editing || isNew
                  ? <textarea value={doc.notes ?? ""} onChange={e => set("notes", e.target.value)} rows={3} placeholder="Notes visible to the customer…" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 resize-none" />
                  : <p className="text-sm text-gray-500">{doc.notes || "—"}</p>}
              </div>
              <div>
                <p className="text-[10px] font-bold text-sky-600 uppercase tracking-widest mb-2">Payment Terms</p>
                {editing || isNew
                  ? <textarea value={doc.terms ?? ""} onChange={e => set("terms", e.target.value)} rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 resize-none" />
                  : <p className="text-sm text-gray-500">{doc.terms || "—"}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showPaid && (
        <MarkPaidModal invoice={doc} onClose={() => setShowPaid(false)}
          onPaid={(updated) => { onSave(updated, "updated"); setShowPaid(false); }} />
      )}
    </div>
  );
}

// ─── Main List ────────────────────────────────────────────────────────────────

export default function InvoicesClient({ invoices: initial, customers, products, shop }) {
  const [invoices, setInvoices] = useState(initial);
  const [open, setOpen] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const stats = useMemo(() => {
    const unpaid = invoices.filter(i => ["sent", "overdue"].includes(i.status));
    return {
      total: invoices.length,
      paid: invoices.filter(i => i.status === "paid").length,
      unpaid: unpaid.length,
      overdue: invoices.filter(i => i.status === "sent" && i.due_date && isPast(new Date(i.due_date))).length,
      outstanding: unpaid.reduce((s, i) => s + Number(i.amount_due ?? i.total ?? 0), 0),
    };
  }, [invoices]);

  const filtered = useMemo(() => invoices.filter(i => {
    const effectiveStatus = i.status === "sent" && i.due_date && isPast(new Date(i.due_date)) ? "overdue" : i.status;
    const matchStatus = statusFilter === "all" || effectiveStatus === statusFilter;
    const q = search.toLowerCase();
    const matchSearch = !q || i.invoice_number.toLowerCase().includes(q) || i.customer_name?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  }), [invoices, search, statusFilter]);

  const handleSave = (updated, mode) => {
    if (mode === "created") {
      setInvoices(prev => [updated, ...prev]);
      setOpen(null);
    } else {
      setInvoices(prev => prev.map(i => i.id === updated.id ? { ...i, ...updated } : i));
      setOpen(updated);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this invoice?")) return;
    await fetch(`/api/invoices/${id}`, { method: "DELETE" });
    setInvoices(prev => prev.filter(i => i.id !== id));
    setOpen(null);
  };

  return (
    <>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
            <p className="text-sm text-gray-500 mt-0.5">Track billing and payments</p>
          </div>
          <button onClick={() => setOpen("new")}
            className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 text-white text-sm font-semibold rounded-xl hover:bg-sky-700 transition-colors shadow-sm">
            <Plus size={16} /> New Invoice
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: "Total", value: stats.total, color: "text-gray-900" },
            { label: "Paid", value: stats.paid, color: "text-emerald-600" },
            { label: "Unpaid", value: stats.unpaid, color: "text-blue-600" },
            { label: "Overdue", value: stats.overdue, color: "text-red-600" },
            { label: "Outstanding", value: fmtAmt(stats.outstanding), color: "text-sky-700" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <p className="text-xs text-gray-400">{s.label}</p>
              <p className={`text-xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by number or customer…"
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
          </div>
          {["all", "draft", "sent", "overdue", "paid", "cancelled"].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl transition-colors capitalize ${statusFilter === s ? "bg-sky-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
              {s === "all" ? "All" : STATUS[s]?.label ?? s}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-16 text-center">
              <FileText size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No invoices found</p>
              <button onClick={() => setOpen("new")} className="mt-3 text-sm text-sky-600 hover:underline">Create your first invoice</button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Invoice #</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Customer</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Issued</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Due</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Total</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Due Amount</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(inv => {
                  const overdue = inv.status === "sent" && inv.due_date && isPast(new Date(inv.due_date)) && !isToday(new Date(inv.due_date));
                  return (
                    <tr key={inv.id} className="hover:bg-sky-50/30 cursor-pointer transition-colors" onClick={() => setOpen(inv)}>
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-sky-700">{inv.invoice_number}</td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-gray-900">{inv.customer_name}</p>
                        {inv.customer_email && <p className="text-xs text-gray-400">{inv.customer_email}</p>}
                      </td>
                      <td className="px-5 py-3.5"><StatusBadge status={inv.status} dueDate={inv.due_date} /></td>
                      <td className="px-5 py-3.5 text-gray-500">{inv.issue_date}</td>
                      <td className={`px-5 py-3.5 font-medium ${overdue ? "text-red-600" : "text-gray-500"}`}>{inv.due_date ?? "—"}</td>
                      <td className="px-5 py-3.5 text-right font-semibold text-gray-900">{fmtAmt(inv.total)}</td>
                      <td className={`px-5 py-3.5 text-right font-semibold ${inv.status === "paid" ? "text-emerald-600" : overdue ? "text-red-600" : "text-gray-800"}`}>
                        {inv.status === "paid" ? "Paid" : fmtAmt(inv.amount_due ?? inv.total)}
                      </td>
                      <td className="px-5 py-3.5 text-right" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => printDocument(inv, shop)} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg"><Printer size={14} /></button>
                          <button onClick={() => handleDelete(inv.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {open && (
        <InvoiceEditor
          invoice={open === "new" ? null : open}
          shop={shop}
          customers={customers}
          products={products}
          onSave={handleSave}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
