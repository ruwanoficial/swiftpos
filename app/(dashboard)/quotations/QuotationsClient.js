"use client";

import { useState, useMemo, useCallback } from "react";
import {
  Plus, Search, X, Trash2, ArrowRight, Send, CheckCircle,
  XCircle, Printer, Edit3, FileText, ChevronLeft, Copy, MoreHorizontal,
} from "lucide-react";
import { format, addDays } from "date-fns";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmtAmt = (n) => `Rs. ${Number(n ?? 0).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const STATUS = {
  draft:     { label: "Draft",     color: "bg-gray-100 text-gray-600",       dot: "#9CA3AF" },
  sent:      { label: "Sent",      color: "bg-blue-100 text-blue-700",        dot: "#3B82F6" },
  accepted:  { label: "Accepted",  color: "bg-emerald-100 text-emerald-700",  dot: "#10B981" },
  rejected:  { label: "Rejected",  color: "bg-red-100 text-red-600",          dot: "#EF4444" },
  expired:   { label: "Expired",   color: "bg-orange-100 text-orange-600",    dot: "#F97316" },
  converted: { label: "Converted", color: "bg-violet-100 text-violet-700",    dot: "#7C3AED" },
};

function StatusBadge({ status }) {
  const s = STATUS[status] ?? STATUS.draft;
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

function printDocument(quote, shop) {
  const { subtotal, taxAmount, total } = calcTotals(
    quote.quotation_items ?? [],
    quote.tax_rate,
    quote.discount_amount
  );

  const html = `<!DOCTYPE html><html>
<head>
<meta charset="utf-8"/>
<title>Quotation ${quote.quotation_number}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; color: #1a1a2e; background: #fff; }
  .page { max-width: 800px; margin: 0 auto; padding: 48px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 48px; }
  .shop-logo { width: 64px; height: 64px; object-fit: contain; border-radius: 12px; }
  .shop-initial { width: 64px; height: 64px; border-radius: 12px; background: linear-gradient(135deg,#7C3AED,#4F46E5); display:flex; align-items:center; justify-content:center; color:#fff; font-size:28px; font-weight:800; }
  .shop-info { }
  .shop-name { font-size: 22px; font-weight: 800; color: #1a1a2e; }
  .shop-sub { font-size: 12px; color: #6b7280; margin-top: 4px; line-height: 1.6; }
  .doc-badge { text-align: right; }
  .doc-type { font-size: 36px; font-weight: 900; color: #7C3AED; letter-spacing: -1px; text-transform: uppercase; }
  .doc-number { font-size: 14px; color: #6b7280; margin-top: 4px; font-family: monospace; }
  .meta-row { display: flex; gap: 32px; background: #F9F7FF; border-radius: 12px; padding: 20px 24px; margin-bottom: 32px; }
  .meta-block { flex: 1; }
  .meta-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #7C3AED; margin-bottom: 6px; }
  .meta-value { font-size: 14px; color: #1a1a2e; font-weight: 500; }
  .meta-sub { font-size: 12px; color: #6b7280; margin-top: 2px; }
  .divider { height: 1px; background: #E5E7EB; margin: 24px 0; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
  thead tr { background: #7C3AED; }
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
  .total-label { color: #6b7280; min-width: 120px; text-align: right; }
  .total-value { min-width: 100px; text-align: right; color: #1a1a2e; }
  .total-grand { display: flex; gap: 48px; background: #7C3AED; border-radius: 10px; padding: 14px 20px; margin-top: 4px; }
  .total-grand .total-label { color: rgba(255,255,255,0.8); font-weight: 700; }
  .total-grand .total-value { color: white; font-size: 18px; font-weight: 900; }
  .footer { display: flex; gap: 32px; margin-top: 24px; }
  .footer-block { flex: 1; }
  .footer-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #7C3AED; margin-bottom: 8px; }
  .footer-text { font-size: 12px; color: #6b7280; line-height: 1.7; }
  .stamp { position: absolute; top: 200px; right: 80px; border: 4px solid; border-radius: 8px; padding: 8px 20px; font-size: 22px; font-weight: 900; text-transform: uppercase; letter-spacing: 3px; transform: rotate(-15deg); opacity: 0.18; }
  .stamp-accepted { border-color: #10B981; color: #10B981; }
  .stamp-rejected { border-color: #EF4444; color: #EF4444; }
  .stamp-expired  { border-color: #F97316; color: #F97316; }
  @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
</style>
</head>
<body>
<div class="page" style="position:relative">
  ${quote.status === "accepted" ? '<div class="stamp stamp-accepted">Accepted</div>' : ""}
  ${quote.status === "rejected" ? '<div class="stamp stamp-rejected">Rejected</div>' : ""}
  ${quote.status === "expired"  ? '<div class="stamp stamp-expired">Expired</div>'  : ""}

  <div class="header">
    <div class="shop-info">
      ${shop?.logo_url
        ? `<img src="${shop.logo_url}" class="shop-logo" style="margin-bottom:10px"/>`
        : `<div class="shop-initial" style="margin-bottom:10px">${(shop?.name?.[0] ?? "C").toUpperCase()}</div>`}
      <div class="shop-name">${shop?.name ?? "Your Shop"}</div>
      <div class="shop-sub">
        ${shop?.address_line1 ? shop.address_line1 + "<br/>" : ""}
        ${shop?.city ? shop.city + ", " : ""}${shop?.country ?? "Sri Lanka"}<br/>
        ${shop?.phone ? "Tel: " + shop.phone + " &nbsp;|&nbsp; " : ""}${shop?.email ?? ""}
      </div>
    </div>
    <div class="doc-badge">
      <div class="doc-type">Quotation</div>
      <div class="doc-number"># ${quote.quotation_number}</div>
    </div>
  </div>

  <div class="meta-row">
    <div class="meta-block">
      <div class="meta-label">Bill To</div>
      <div class="meta-value">${quote.customer_name}</div>
      ${quote.customer_email ? `<div class="meta-sub">${quote.customer_email}</div>` : ""}
      ${quote.customer_phone ? `<div class="meta-sub">${quote.customer_phone}</div>` : ""}
      ${quote.customer_address ? `<div class="meta-sub">${quote.customer_address}</div>` : ""}
    </div>
    <div class="meta-block">
      <div class="meta-label">Issue Date</div>
      <div class="meta-value">${quote.issue_date}</div>
    </div>
    ${quote.valid_until ? `<div class="meta-block">
      <div class="meta-label">Valid Until</div>
      <div class="meta-value">${quote.valid_until}</div>
    </div>` : ""}
    <div class="meta-block">
      <div class="meta-label">Status</div>
      <div class="meta-value">${STATUS[quote.status]?.label ?? "Draft"}</div>
    </div>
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
      ${(quote.quotation_items ?? []).sort((a,b) => a.sort_order - b.sort_order).map(item => `
      <tr>
        <td>
          <div class="item-name">${item.name}</div>
          ${item.description ? `<div class="item-desc">${item.description}</div>` : ""}
        </td>
        <td style="text-align:right">${item.quantity}</td>
        <td style="text-align:right">Rs. ${Number(item.unit_price).toLocaleString("en-LK",{minimumFractionDigits:2})}</td>
        <td style="text-align:right">${item.discount_pct > 0 ? item.discount_pct + "%" : "—"}</td>
        <td>Rs. ${Number(item.line_total).toLocaleString("en-LK",{minimumFractionDigits:2})}</td>
      </tr>`).join("")}
    </tbody>
  </table>

  <div class="totals">
    <div class="total-row"><span class="total-label">Subtotal</span><span class="total-value">Rs. ${Number(subtotal).toLocaleString("en-LK",{minimumFractionDigits:2})}</span></div>
    ${parseFloat(quote.discount_amount) > 0 ? `<div class="total-row"><span class="total-label">Discount</span><span class="total-value" style="color:#EF4444">− Rs. ${Number(quote.discount_amount).toLocaleString("en-LK",{minimumFractionDigits:2})}</span></div>` : ""}
    ${parseFloat(quote.tax_rate) > 0 ? `<div class="total-row"><span class="total-label">${shop?.tax_name ?? "Tax"} (${quote.tax_rate}%)</span><span class="total-value">Rs. ${Number(taxAmount).toLocaleString("en-LK",{minimumFractionDigits:2})}</span></div>` : ""}
    <div class="total-grand">
      <span class="total-label">Total</span>
      <span class="total-value">Rs. ${Number(total).toLocaleString("en-LK",{minimumFractionDigits:2})}</span>
    </div>
  </div>

  ${quote.notes || quote.terms ? `<div class="footer">
    ${quote.notes ? `<div class="footer-block"><div class="footer-label">Notes</div><div class="footer-text">${quote.notes}</div></div>` : ""}
    ${quote.terms ? `<div class="footer-block"><div class="footer-label">Terms & Conditions</div><div class="footer-text">${quote.terms}</div></div>` : ""}
  </div>` : ""}

  <div style="margin-top:48px; border-top: 1px solid #E5E7EB; padding-top: 16px; text-align:center; font-size:11px; color:#9CA3AF;">
    Generated by Ceylonra &nbsp;·&nbsp; ${new Date().toLocaleDateString("en-LK")}
  </div>
</div>
<script>window.onload=()=>{window.print();}</script>
</body></html>`;

  const w = window.open("", "_blank", "width=900,height=700");
  w.document.write(html);
  w.document.close();
}

// ─── Line Item Row ─────────────────────────────────────────────────────────────

function ItemRow({ item, idx, products, onChange, onRemove }) {
  const [productSearch, setProductSearch] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = useMemo(() => {
    if (!productSearch || productSearch.length < 1) return [];
    return products.filter(p =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      (p.sku?.toLowerCase().includes(productSearch.toLowerCase()))
    ).slice(0, 6);
  }, [productSearch, products]);

  const lineTotal = parseFloat(item.quantity || 0) * parseFloat(item.unit_price || 0) * (1 - parseFloat(item.discount_pct || 0) / 100);

  return (
    <div className="grid grid-cols-[2fr_1fr_1fr_80px_100px_32px] gap-2 items-start">
      {/* Name / product search */}
      <div className="relative">
        <input
          value={item.name}
          onChange={e => { onChange({ ...item, name: e.target.value }); setProductSearch(e.target.value); setShowSuggestions(true); }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          placeholder="Item description…"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
        />
        {item.description !== undefined && (
          <input
            value={item.description ?? ""}
            onChange={e => onChange({ ...item, description: e.target.value })}
            placeholder="Additional details (optional)"
            className="w-full border border-gray-100 rounded-lg px-3 py-1.5 text-xs text-gray-400 mt-1 focus:outline-none focus:ring-1 focus:ring-violet-300 bg-gray-50"
          />
        )}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
            {suggestions.map(p => (
              <button
                key={p.id}
                type="button"
                onMouseDown={() => {
                  onChange({ ...item, name: p.name, unit_price: p.selling_price ?? 0, product_id: p.id });
                  setProductSearch("");
                  setShowSuggestions(false);
                }}
                className="w-full px-3 py-2.5 text-left text-sm hover:bg-violet-50 flex justify-between"
              >
                <span className="font-medium text-gray-800">{p.name}</span>
                <span className="text-gray-400 text-xs">{fmtAmt(p.selling_price)}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <input
        type="number" min="0.001" step="0.001"
        value={item.quantity}
        onChange={e => onChange({ ...item, quantity: e.target.value })}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-right focus:outline-none focus:ring-2 focus:ring-violet-400"
      />
      <input
        type="number" min="0" step="0.01"
        value={item.unit_price}
        onChange={e => onChange({ ...item, unit_price: e.target.value })}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-right focus:outline-none focus:ring-2 focus:ring-violet-400"
      />
      <input
        type="number" min="0" max="100" step="0.1"
        value={item.discount_pct ?? 0}
        onChange={e => onChange({ ...item, discount_pct: e.target.value })}
        className="border border-gray-200 rounded-lg px-2 py-2 text-sm text-right focus:outline-none focus:ring-2 focus:ring-violet-400"
      />
      <div className="border border-gray-100 bg-gray-50 rounded-lg px-3 py-2 text-sm text-right font-semibold text-gray-800">
        {fmtAmt(lineTotal)}
      </div>
      <button type="button" onClick={onRemove} className="p-1.5 text-gray-300 hover:text-red-500 transition-colors mt-1.5">
        <Trash2 size={15} />
      </button>
    </div>
  );
}

// ─── Document Editor / Viewer ─────────────────────────────────────────────────

function QuoteEditor({ quote, shop, customers, products, onSave, onClose }) {
  const [editing, setEditing] = useState(!quote); // new = edit mode immediately
  const [doc, setDoc] = useState(quote ?? {
    quotation_number: "QT-NEW",
    customer_name: "", customer_email: "", customer_phone: "", customer_address: "",
    issue_date: format(new Date(), "yyyy-MM-dd"),
    valid_until: format(addDays(new Date(), 30), "yyyy-MM-dd"),
    status: "draft",
    tax_rate: shop?.tax_rate ?? 0,
    discount_amount: 0,
    notes: "",
    terms: "This quotation is valid for the period stated above. Prices are subject to change after expiry.",
    quotation_items: [],
  });
  const [items, setItems] = useState(
    (quote?.quotation_items ?? []).sort((a, b) => a.sort_order - b.sort_order).map(i => ({ ...i }))
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [showCustSuggestions, setShowCustSuggestions] = useState(false);
  const [actionLoading, setActionLoading] = useState("");

  const custSuggestions = useMemo(() =>
    customers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase())).slice(0, 5),
    [customers, customerSearch]
  );

  const { subtotal, taxAmount, total } = calcTotals(items, doc.tax_rate, doc.discount_amount);

  const set = (k, v) => setDoc(prev => ({ ...prev, [k]: v }));

  const addItem = () => setItems(prev => [...prev, {
    id: crypto.randomUUID(), name: "", description: "", quantity: 1, unit_price: 0, discount_pct: 0, product_id: null,
  }]);

  const handleSave = async () => {
    if (!doc.customer_name) { setError("Customer name is required"); return; }
    if (items.length === 0) { setError("Add at least one item"); return; }
    setSaving(true); setError("");
    try {
      const payload = { ...doc, items, tax_rate: doc.tax_rate, discount_amount: doc.discount_amount };
      const isNew = !quote;
      const res = await fetch(isNew ? "/api/quotations" : `/api/quotations/${quote.id}`, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error); return; }
      onSave(json.quotation, isNew ? "created" : "updated");
      setEditing(false);
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleAction = async (action, extraPayload = {}) => {
    setActionLoading(action);
    try {
      const res = await fetch(`/api/quotations/${doc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...extraPayload }),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error ?? "Failed"); return; }
      if (action === "convert_to_invoice") {
        onSave({ ...doc, status: "converted", converted_to_invoice_id: json.invoice?.id }, "converted");
      } else {
        onSave(json.quotation, "updated");
      }
    } finally { setActionLoading(""); }
  };

  const canEdit = !doc.id || ["draft", "sent"].includes(doc.status);
  const isNew = !doc.id;

  return (
    <div className="fixed inset-0 bg-gray-100 z-50 overflow-y-auto">
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronLeft size={18} />
          </button>
          <div>
            <h2 className="font-bold text-gray-900 text-sm">{isNew ? "New Quotation" : doc.quotation_number}</h2>
            {!isNew && <StatusBadge status={doc.status} />}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {error && <p className="text-xs text-red-500">{error}</p>}
          {!isNew && (
            <>
              {!editing && canEdit && (
                <button onClick={() => setEditing(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                  <Edit3 size={14} /> Edit
                </button>
              )}
              {doc.status === "draft" && (
                <button onClick={() => handleAction("update", { status: "sent" })} disabled={actionLoading === "update"}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors">
                  <Send size={14} /> Mark Sent
                </button>
              )}
              {doc.status === "sent" && (
                <>
                  <button onClick={() => handleAction("update", { status: "accepted" })} disabled={!!actionLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg transition-colors">
                    <CheckCircle size={14} /> Accept
                  </button>
                  <button onClick={() => handleAction("update", { status: "rejected" })} disabled={!!actionLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors">
                    <XCircle size={14} /> Reject
                  </button>
                </>
              )}
              {(doc.status === "accepted" || doc.status === "sent") && !doc.converted_to_invoice_id && (
                <button onClick={() => handleAction("convert_to_invoice")} disabled={actionLoading === "convert_to_invoice"}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-violet-600 text-white hover:bg-violet-700 rounded-lg transition-colors">
                  <ArrowRight size={14} /> Convert to Invoice
                </button>
              )}
              <button onClick={() => printDocument(doc, shop)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-gray-800 text-white hover:bg-gray-900 rounded-lg transition-colors">
                <Printer size={14} /> Print / PDF
              </button>
            </>
          )}
          {(editing || isNew) && (
            <>
              {!isNew && <button onClick={() => setEditing(false)} className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>}
              <button onClick={handleSave} disabled={saving}
                className="flex items-center gap-1.5 px-4 py-1.5 text-sm bg-violet-600 text-white hover:bg-violet-700 rounded-lg transition-colors disabled:opacity-50">
                {saving ? "Saving…" : (isNew ? "Create Quotation" : "Save Changes")}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Document body */}
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Header gradient */}
          <div className="h-2 bg-gradient-to-r from-violet-600 to-indigo-500" />

          <div className="p-8">
            {/* Shop + Doc title */}
            <div className="flex justify-between items-start mb-8">
              <div>
                {shop?.logo_url
                  ? <img src={shop.logo_url} alt="logo" className="h-14 w-14 rounded-xl object-contain mb-2" />
                  : <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white text-2xl font-black mb-2">{(shop?.name?.[0] ?? "C").toUpperCase()}</div>
                }
                <p className="font-bold text-gray-900 text-lg">{shop?.name ?? "Your Shop"}</p>
                <p className="text-xs text-gray-400 mt-0.5">{shop?.address_line1}{shop?.city ? `, ${shop.city}` : ""}</p>
                <p className="text-xs text-gray-400">{shop?.phone} {shop?.email ? `· ${shop.email}` : ""}</p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-black text-violet-600 tracking-tight uppercase">Quotation</p>
                <p className="text-sm text-gray-400 font-mono mt-1"># {doc.quotation_number}</p>
                {!isNew && <StatusBadge status={doc.status} />}
              </div>
            </div>

            {/* Meta grid */}
            <div className="grid grid-cols-3 gap-4 p-5 bg-violet-50/60 rounded-2xl mb-8">
              {/* Bill To */}
              <div className="col-span-2">
                <p className="text-[10px] font-bold text-violet-600 uppercase tracking-widest mb-2">Bill To</p>
                {editing || isNew ? (
                  <div className="space-y-2">
                    <div className="relative">
                      <input
                        value={doc.customer_name}
                        onChange={e => { set("customer_name", e.target.value); setCustomerSearch(e.target.value); setShowCustSuggestions(true); }}
                        onFocus={() => setShowCustSuggestions(true)}
                        onBlur={() => setTimeout(() => setShowCustSuggestions(false), 150)}
                        placeholder="Customer name *"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                      />
                      {showCustSuggestions && custSuggestions.length > 0 && (
                        <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                          {custSuggestions.map(c => (
                            <button key={c.id} type="button" onMouseDown={() => {
                              setDoc(prev => ({ ...prev, customer_id: c.id, customer_name: c.name, customer_email: c.email ?? "", customer_phone: c.phone ?? "", customer_address: c.address ?? "" }));
                              setShowCustSuggestions(false);
                            }} className="w-full px-3 py-2.5 text-left text-sm hover:bg-violet-50 flex justify-between">
                              <span className="font-medium">{c.name}</span>
                              <span className="text-gray-400 text-xs">{c.phone}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input value={doc.customer_email ?? ""} onChange={e => set("customer_email", e.target.value)} placeholder="Email" className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
                      <input value={doc.customer_phone ?? ""} onChange={e => set("customer_phone", e.target.value)} placeholder="Phone" className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
                    </div>
                    <input value={doc.customer_address ?? ""} onChange={e => set("customer_address", e.target.value)} placeholder="Address" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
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

              {/* Dates */}
              <div className="space-y-3">
                <div>
                  <p className="text-[10px] font-bold text-violet-600 uppercase tracking-widest mb-1">Issue Date</p>
                  {editing || isNew
                    ? <input type="date" value={doc.issue_date} onChange={e => set("issue_date", e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-violet-400" />
                    : <p className="text-sm font-medium text-gray-800">{doc.issue_date}</p>
                  }
                </div>
                <div>
                  <p className="text-[10px] font-bold text-violet-600 uppercase tracking-widest mb-1">Valid Until</p>
                  {editing || isNew
                    ? <input type="date" value={doc.valid_until ?? ""} onChange={e => set("valid_until", e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-violet-400" />
                    : <p className="text-sm font-medium text-gray-800">{doc.valid_until ?? "—"}</p>
                  }
                </div>
              </div>
            </div>

            {/* Items table */}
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
                      <ItemRow
                        key={item.id ?? idx}
                        item={item}
                        idx={idx}
                        products={products}
                        onChange={updated => setItems(prev => prev.map((i, j) => j === idx ? updated : i))}
                        onRemove={() => setItems(prev => prev.filter((_, j) => j !== idx))}
                      />
                    ))}
                    <button onClick={addItem} type="button"
                      className="flex items-center gap-2 text-sm text-violet-600 hover:text-violet-800 mt-2 px-1">
                      <Plus size={15} /> Add line item
                    </button>
                  </>
                ) : (
                  (doc.quotation_items ?? []).sort((a, b) => a.sort_order - b.sort_order).map((item, idx) => (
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
              <div className="w-72 space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span><span className="font-medium">{fmtAmt(subtotal)}</span>
                </div>
                {editing || isNew ? (
                  <>
                    <div className="flex items-center justify-between text-sm text-gray-600 gap-2">
                      <label className="whitespace-nowrap">Discount (Rs.)</label>
                      <input type="number" min="0" step="0.01" value={doc.discount_amount}
                        onChange={e => set("discount_amount", e.target.value)}
                        className="w-28 border border-gray-200 rounded-lg px-2 py-1 text-sm text-right focus:outline-none focus:ring-2 focus:ring-violet-400" />
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600 gap-2">
                      <label className="whitespace-nowrap">{shop?.tax_name ?? "Tax"} %</label>
                      <input type="number" min="0" max="100" step="0.1" value={doc.tax_rate}
                        onChange={e => set("tax_rate", e.target.value)}
                        className="w-28 border border-gray-200 rounded-lg px-2 py-1 text-sm text-right focus:outline-none focus:ring-2 focus:ring-violet-400" />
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
                <div className="flex justify-between font-bold text-base bg-violet-600 text-white px-4 py-3 rounded-xl">
                  <span>Total</span><span>{fmtAmt(total)}</span>
                </div>
              </div>
            </div>

            {/* Notes + Terms */}
            <div className="grid grid-cols-2 gap-6 mt-8 pt-6 border-t border-gray-100">
              <div>
                <p className="text-[10px] font-bold text-violet-600 uppercase tracking-widest mb-2">Notes</p>
                {editing || isNew
                  ? <textarea value={doc.notes ?? ""} onChange={e => set("notes", e.target.value)} rows={3} placeholder="Notes visible to the customer…" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none" />
                  : <p className="text-sm text-gray-500">{doc.notes || "—"}</p>
                }
              </div>
              <div>
                <p className="text-[10px] font-bold text-violet-600 uppercase tracking-widest mb-2">Terms & Conditions</p>
                {editing || isNew
                  ? <textarea value={doc.terms ?? ""} onChange={e => set("terms", e.target.value)} rows={3} placeholder="Payment terms, validity, etc." className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none" />
                  : <p className="text-sm text-gray-500">{doc.terms || "—"}</p>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main List View ───────────────────────────────────────────────────────────

export default function QuotationsClient({ quotations: initial, customers, products, shop }) {
  const [quotations, setQuotations] = useState(initial);
  const [open, setOpen] = useState(null); // null | "new" | quote object
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const stats = useMemo(() => ({
    total: quotations.length,
    draft: quotations.filter(q => q.status === "draft").length,
    sent: quotations.filter(q => q.status === "sent").length,
    accepted: quotations.filter(q => q.status === "accepted").length,
    value: quotations.filter(q => ["sent","accepted"].includes(q.status)).reduce((s, q) => s + Number(q.total ?? 0), 0),
  }), [quotations]);

  const filtered = useMemo(() => quotations.filter(q => {
    const matchStatus = statusFilter === "all" || q.status === statusFilter;
    const q2 = search.toLowerCase();
    const matchSearch = !q2 || q.quotation_number.toLowerCase().includes(q2) || q.customer_name?.toLowerCase().includes(q2);
    return matchStatus && matchSearch;
  }), [quotations, search, statusFilter]);

  const handleSave = (updated, mode) => {
    if (mode === "created") {
      setQuotations(prev => [updated, ...prev]);
    } else {
      setQuotations(prev => prev.map(q => q.id === updated.id ? { ...q, ...updated } : q));
    }
    if (mode !== "created") setOpen(updated);
    else setOpen(null);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this quotation?")) return;
    await fetch(`/api/quotations/${id}`, { method: "DELETE" });
    setQuotations(prev => prev.filter(q => q.id !== id));
    setOpen(null);
  };

  return (
    <>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Quotations</h1>
            <p className="text-sm text-gray-500 mt-0.5">Create and manage customer proposals</p>
          </div>
          <button
            onClick={() => setOpen("new")}
            className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 text-white text-sm font-semibold rounded-xl hover:bg-violet-700 transition-colors shadow-sm"
          >
            <Plus size={16} /> New Quotation
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: "Total", value: stats.total, color: "text-gray-900" },
            { label: "Draft", value: stats.draft, color: "text-gray-500" },
            { label: "Sent", value: stats.sent, color: "text-blue-600" },
            { label: "Accepted", value: stats.accepted, color: "text-emerald-600" },
            { label: "Pipeline Value", value: fmtAmt(stats.value), color: "text-violet-700" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <p className="text-xs text-gray-400">{s.label}</p>
              <p className={`text-xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by number or customer…"
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
          </div>
          {["all", "draft", "sent", "accepted", "rejected", "converted"].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl transition-colors capitalize ${statusFilter === s ? "bg-violet-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
              {s === "all" ? "All" : STATUS[s]?.label ?? s}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-16 text-center">
              <FileText size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No quotations found</p>
              <button onClick={() => setOpen("new")} className="mt-3 text-sm text-violet-600 hover:underline">Create your first quotation</button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Quote #</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Customer</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Valid Until</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Total</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(q => (
                  <tr key={q.id} className="hover:bg-violet-50/30 cursor-pointer transition-colors" onClick={() => setOpen(q)}>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-violet-700">{q.quotation_number}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-900">{q.customer_name}</p>
                      {q.customer_email && <p className="text-xs text-gray-400">{q.customer_email}</p>}
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={q.status} /></td>
                    <td className="px-5 py-3.5 text-gray-500">{q.issue_date}</td>
                    <td className="px-5 py-3.5 text-gray-500">{q.valid_until ?? "—"}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-gray-900">{fmtAmt(q.total)}</td>
                    <td className="px-5 py-3.5 text-right" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => printDocument(q, shop)} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"><Printer size={14} /></button>
                        <button onClick={() => handleDelete(q.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Document overlay */}
      {open && (
        <QuoteEditor
          quote={open === "new" ? null : open}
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
