"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { formatCurrency } from "@/lib/utils/format";
import { Search, Printer, CheckSquare, Square, X, Plus, Minus, ScanLine, QrCode, Hash } from "lucide-react";

const LABEL_SIZES = [
  { id: "38x21", label: "38×21mm", w: 38, h: 21 },
  { id: "50x30", label: "50×30mm", w: 50, h: 30 },
  { id: "70x36", label: "70×36mm", w: 70, h: 36 },
  { id: "100x50", label: "100×50mm", w: 100, h: 50 },
];

// ── Barcode rendered into SVG via JsBarcode ──────────────────────────────
function BarcodeImage({ value, height }) {
  const ref = useRef(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!value || !ref.current) return;
    setError(false);
    import("jsbarcode").then(({ default: JsBarcode }) => {
      try {
        JsBarcode(ref.current, String(value), {
          format: "CODE128",
          width: 1.5,
          height: height ?? 32,
          displayValue: true,
          fontSize: 9,
          margin: 2,
          textMargin: 1,
        });
      } catch {
        setError(true);
      }
    });
  }, [value, height]);

  if (error) return <span style={{ fontSize: 8, color: "#bbb" }}>Invalid barcode</span>;
  return <svg ref={ref} style={{ maxWidth: "100%", display: "block" }} />;
}

// ── QR code rendered to canvas ───────────────────────────────────────────
function QRImage({ value, size }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!value || !ref.current) return;
    import("qrcode").then(({ default: QRCode }) => {
      QRCode.toCanvas(ref.current, String(value), {
        width: size ?? 80,
        margin: 1,
        errorCorrectionLevel: "M",
        color: { dark: "#000000", light: "#ffffff" },
      });
    });
  }, [value, size]);

  return <canvas ref={ref} style={{ display: "block" }} />;
}

// ── Single label card ────────────────────────────────────────────────────
function LabelCard({ product, size, opts }) {
  const { showPrice, showSKU, showShop, shopName, codeType, codeSource } = opts;

  // Determine what code to use
  const code =
    codeSource === "barcode" ? product.barcode :
    codeSource === "sku"     ? product.sku :
    product.barcode || product.sku || null;

  const PX_PER_MM = 3.78;
  const w = Math.round(size.w * PX_PER_MM * 1.4); // scale for screen preview
  const h = Math.round(size.h * PX_PER_MM * 1.4);
  const bcH = Math.round(h * 0.40);

  return (
    <div style={{
      width: w, height: h,
      backgroundColor: "#fff",
      border: "1px solid #ddd",
      borderRadius: 4,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: 4,
      gap: 2,
      overflow: "hidden",
      flexShrink: 0,
    }}>
      {showShop && (
        <div style={{ fontSize: 6, color: "#aaa", textAlign: "center", width: "100%", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
          {shopName}
        </div>
      )}
      <div style={{ fontSize: 7, fontWeight: "bold", textAlign: "center", width: "100%", lineHeight: 1.2, overflow: "hidden", color: "#000", maxHeight: 18 }}>
        {product.name}
      </div>

      {code ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: bcH, overflow: "hidden" }}>
          {codeType === "qr"
            ? <QRImage value={code} size={bcH} />
            : <BarcodeImage value={code} height={bcH - 12} />
          }
        </div>
      ) : (
        <div style={{ fontSize: 6, color: "#ccc", fontStyle: "italic", flex: 1, display: "flex", alignItems: "center" }}>
          No barcode / SKU
        </div>
      )}

      {showPrice && (
        <div style={{ fontSize: 9, fontWeight: "bold", color: "#000", textAlign: "center" }}>
          Rs. {parseFloat(product.selling_price || 0).toFixed(2)}
        </div>
      )}
      {showSKU && product.sku && (
        <div style={{ fontSize: 6, color: "#999", fontFamily: "monospace", textAlign: "center" }}>
          {product.sku}
        </div>
      )}
    </div>
  );
}

// ── Main component ───────────────────────────────────────────────────────
export default function BarcodeLabelsClient({ products, shopName }) {
  const [search, setSearch]       = useState("");
  const [selected, setSelected]   = useState({});
  const [labelSize, setLabelSize] = useState("50x30");
  const [codeType, setCodeType]   = useState("barcode"); // barcode | qr
  const [codeSource, setCodeSource] = useState("auto"); // auto | barcode | sku
  const [showPrice, setShowPrice] = useState(true);
  const [showSKU, setShowSKU]     = useState(true);
  const [showShop, setShowShop]   = useState(true);
  const [tab, setTab]             = useState("select"); // mobile: select | preview

  const size = LABEL_SIZES.find(s => s.id === labelSize) ?? LABEL_SIZES[1];
  const opts = { showPrice, showSKU, showShop, shopName, codeType, codeSource };

  const filtered = useMemo(() =>
    products.filter(p =>
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.sku ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode ?? "").toLowerCase().includes(search.toLowerCase())
    ), [products, search]);

  const totalLabels = Object.values(selected).reduce((s, q) => s + q, 0);

  const labelList = useMemo(() =>
    Object.entries(selected).flatMap(([id, qty]) => {
      const p = products.find(pr => pr.id === id);
      return p ? Array(qty).fill(p) : [];
    }), [selected, products]);

  function toggle(id) {
    setSelected(prev => {
      if (id in prev) { const n = { ...prev }; delete n[id]; return n; }
      return { ...prev, [id]: 1 };
    });
  }

  function setQty(id, delta) {
    setSelected(prev => ({ ...prev, [id]: Math.max(1, Math.min(99, (prev[id] ?? 1) + delta)) }));
  }

  function toggleAll() {
    if (Object.keys(selected).length === filtered.length && filtered.length > 0) {
      setSelected({});
    } else {
      const n = {};
      filtered.forEach(p => { n[p.id] = selected[p.id] ?? 1; });
      setSelected(n);
    }
  }

  async function handlePrint() {
    if (labelList.length === 0) return;

    const [{ default: JsBarcode }, { default: QRCode }] = await Promise.all([
      import("jsbarcode"),
      import("qrcode"),
    ]);

    const isQR = codeType === "qr";
    const PT = 2.835; // 1mm in pt
    const lw = size.w * PT;
    const lh = size.h * PT;
    const bcH = Math.round(lh * 0.38);

    // Build each label's HTML
    const labelsHtml = await Promise.all(labelList.map(async (p) => {
      const code =
        codeSource === "barcode" ? p.barcode :
        codeSource === "sku"     ? p.sku :
        p.barcode || p.sku || null;

      let codeHtml = '<div class="no-bc">No barcode / SKU</div>';

      if (code) {
        if (isQR) {
          try {
            const url = await QRCode.toDataURL(String(code), { width: bcH, margin: 1 });
            codeHtml = `<div class="bc"><img src="${url}" style="height:${bcH}pt;width:auto" /></div>`;
          } catch { codeHtml = '<div class="no-bc">QR error</div>'; }
        } else {
          const ns = "http://www.w3.org/2000/svg";
          const svg = document.createElementNS(ns, "svg");
          svg.style.position = "absolute";
          svg.style.left = "-9999px";
          document.body.appendChild(svg);
          try {
            JsBarcode(svg, String(code), {
              format: "CODE128", width: 1.2, height: bcH,
              displayValue: true, fontSize: 7, margin: 1, textMargin: 1,
              background: "#ffffff",
            });
            // Convert SVG to data URL so it prints reliably across browsers
            const svgHtml = new XMLSerializer().serializeToString(svg);
            const svgUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgHtml);
            codeHtml = `<div class="bc"><img src="${svgUrl}" style="max-width:100%;max-height:${bcH}pt;display:block" /></div>`;
          } catch { codeHtml = '<div class="no-bc">Invalid barcode</div>'; }
          document.body.removeChild(svg);
        }
      }

      return `<div class="label">
        ${showShop ? `<div class="shop">${shopName}</div>` : ""}
        <div class="name">${p.name}</div>
        ${codeHtml}
        ${showPrice ? `<div class="price">Rs. ${parseFloat(p.selling_price || 0).toFixed(2)}</div>` : ""}
        ${showSKU && p.sku ? `<div class="sku">${p.sku}</div>` : ""}
      </div>`;
    }));

    const w = window.open("", "_blank");
    if (!w) { alert("Please allow popups to print labels."); return; }

    w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8">
<title>Labels — ${shopName}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box;print-color-adjust:exact;-webkit-print-color-adjust:exact}
body{font-family:Arial,sans-serif;background:#fff;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.sheet{display:flex;flex-wrap:wrap;gap:2pt;padding:8pt}
.label{width:${lw}pt;min-height:${lh}pt;border:.3pt solid #ccc;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2pt;gap:1pt;page-break-inside:avoid;overflow:visible}
.shop{font-size:5pt;color:#aaa;text-align:center;width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.name{font-size:6.5pt;font-weight:bold;text-align:center;width:100%;line-height:1.2}
.bc{display:flex;align-items:center;justify-content:center;width:100%}
.bc img{max-width:100%;display:block}
.no-bc{font-size:5pt;color:#ccc;font-style:italic;text-align:center}
.price{font-size:8pt;font-weight:bold;color:#000;text-align:center}
.sku{font-size:5pt;color:#999;font-family:monospace;text-align:center}
@media print{@page{margin:5mm;size:A4}.label{border-color:transparent}}
</style></head>
<body><div class="sheet">${labelsHtml.join("")}</div>
<script>setTimeout(function(){window.print()},400)<\/script>
</body></html>`);
    w.document.close();
  }

  return (
    <div className="flex flex-col h-full min-h-[540px] bg-gray-50 dark:bg-[#0a0a0a]">

      {/* ── Header ── */}
      <div className="px-6 py-4 bg-white dark:bg-[#111113] border-b border-gray-200 dark:border-white/8 shrink-0">
        <div className="flex flex-wrap gap-3 items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Barcode Labels</h1>
            <p className="text-xs text-gray-400 mt-0.5">Select products → configure → generate & print</p>
          </div>
          <button onClick={handlePrint} disabled={totalLabels === 0}
            className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white text-sm font-semibold rounded-xl transition-colors">
            <Printer className="w-4 h-4" />
            Generate & Print{totalLabels > 0 ? ` (${totalLabels})` : ""}
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap gap-4">
          {/* Label size */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Size</span>
            <div className="flex flex-wrap gap-1">
              {LABEL_SIZES.map(s => (
                <button key={s.id} onClick={() => setLabelSize(s.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${labelSize === s.id ? "bg-violet-600 text-white" : "bg-gray-100 dark:bg-white/8 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/15"}`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Code type */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Type</span>
            <div className="flex flex-wrap gap-1">
              <button onClick={() => setCodeType("barcode")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${codeType === "barcode" ? "bg-violet-600 text-white" : "bg-gray-100 dark:bg-white/8 text-gray-600 dark:text-gray-300"}`}>
                <ScanLine className="w-3 h-3" /> Barcode
              </button>
              <button onClick={() => setCodeType("qr")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${codeType === "qr" ? "bg-violet-600 text-white" : "bg-gray-100 dark:bg-white/8 text-gray-600 dark:text-gray-300"}`}>
                <QrCode className="w-3 h-3" /> QR Code
              </button>
            </div>
          </div>

          {/* Code source */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Use</span>
            <div className="flex flex-wrap gap-1">
              {[
                { id: "auto", label: "Auto" },
                { id: "barcode", label: "Barcode" },
                { id: "sku", label: "SKU" },
              ].map(s => (
                <button key={s.id} onClick={() => setCodeSource(s.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${codeSource === s.id ? "bg-violet-600 text-white" : "bg-gray-100 dark:bg-white/8 text-gray-600 dark:text-gray-300"}`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Show toggles */}
          <div className="flex gap-1 ml-auto">
            {[
              { label: "Price", v: showPrice, set: setShowPrice },
              { label: "SKU",   v: showSKU,   set: setShowSKU },
              { label: "Shop",  v: showShop,  set: setShowShop },
            ].map(t => (
              <button key={t.label} onClick={() => t.set(v => !v)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${t.v ? "bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300" : "bg-gray-100 dark:bg-white/8 text-gray-400"}`}>
                {t.v ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="lg:hidden flex shrink-0 bg-white dark:bg-[#111113] border-b border-gray-200 dark:border-white/8">
        {["select", "preview"].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2.5 text-sm font-semibold capitalize transition-colors border-b-2 ${tab === t ? "border-violet-600 text-violet-600" : "border-transparent text-gray-400"}`}>
            {t === "select" ? "Select Products" : `Preview (${totalLabels})`}
          </button>
        ))}
      </div>

      {/* ── Body ── */}
      <div className="flex-1 min-h-0 flex">

        {/* Left — product list */}
        <div className={`flex flex-col min-w-0 w-full border-r border-gray-200 dark:border-white/8 bg-white dark:bg-[#111113] lg:w-[55%] ${tab === "preview" ? "hidden lg:flex" : "flex"}`}>
          {/* Search bar */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-white/8 flex items-center gap-2 shrink-0">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search name, SKU, barcode…"
                className="w-full h-9 pl-9 pr-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
            <button onClick={toggleAll}
              className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-gray-200 dark:border-white/10 rounded-lg text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5">
              {Object.keys(selected).length === filtered.length && filtered.length > 0
                ? <><CheckSquare className="w-3.5 h-3.5" /> All</>
                : <><Square className="w-3.5 h-3.5" /> All</>}
            </button>
            {Object.keys(selected).length > 0 && (
              <button onClick={() => setSelected({})} className="text-gray-400 hover:text-red-500 shrink-0">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-gray-50 dark:divide-white/5">
            {filtered.length === 0
              ? <p className="py-16 text-center text-sm text-gray-400">No products found</p>
              : filtered.map(p => {
                const isSel = p.id in selected;
                const qty   = selected[p.id] ?? 1;
                const code  = p.barcode || p.sku;
                return (
                  <div key={p.id} onClick={() => toggle(p.id)}
                    className={`px-4 py-3 flex items-center gap-3 cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-white/3 ${isSel ? "bg-violet-50/60 dark:bg-violet-500/5" : ""}`}>

                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${isSel ? "bg-violet-600 border-violet-600" : "border-gray-300 dark:border-gray-600"}`}>
                      {isSel && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-medium text-gray-900 dark:text-white truncate">{p.name}</span>
                        {!code && <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 shrink-0">No code</span>}
                      </div>
                      <div className="flex gap-2 mt-0.5 text-xs text-gray-400 font-mono">
                        {p.barcode && <span>BC: {p.barcode}</span>}
                        {p.sku && <span>SKU: {p.sku}</span>}
                      </div>
                    </div>

                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 shrink-0">{formatCurrency(p.selling_price)}</span>

                    {isSel && (
                      <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                        <button onClick={() => setQty(p.id, -1)} className="w-6 h-6 rounded border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-sm font-bold text-gray-900 dark:text-white">{qty}</span>
                        <button onClick={() => setQty(p.id, 1)} className="w-6 h-6 rounded border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            }
          </div>
        </div>

        {/* Right — live preview */}
        <div className={`flex flex-col flex-1 ${tab === "select" ? "hidden lg:flex" : "flex"}`}>
          <div className="px-5 py-3 border-b border-gray-200 dark:border-white/8 bg-white dark:bg-[#111113] shrink-0 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">Live Preview</p>
              <p className="text-xs text-gray-400">{labelList.length} label{labelList.length !== 1 ? "s" : ""} · {size.label}</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {labelList.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-14 h-14 bg-gray-100 dark:bg-white/8 rounded-2xl flex items-center justify-center">
                  <ScanLine className="w-7 h-7 text-gray-300 dark:text-gray-600" />
                </div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">No products selected</p>
                <p className="text-xs text-gray-400 max-w-xs">Check the boxes on the left to add products. Labels will appear here in real-time.</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-4 content-start">
                {labelList.map((p, i) => (
                  <LabelCard key={`${p.id}-${i}`} product={p} size={size} opts={opts} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
