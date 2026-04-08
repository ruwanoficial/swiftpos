"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { formatCurrency } from "@/lib/utils/format";
import { Search, Printer, CheckSquare, Square, X, Plus, Minus, ScanLine, QrCode, Eye, Settings2 } from "lucide-react";

const LABEL_SIZES = [
  { id: "38x21", label: "38×21mm", w: 38, h: 21 },
  { id: "50x30", label: "50×30mm", w: 50, h: 30 },
  { id: "70x36", label: "70×36mm", w: 70, h: 36 },
  { id: "100x50", label: "100×50mm", w: 100, h: 50 },
];

// Barcode rendered as SVG via JsBarcode (lazy import)
function BarcodeImage({ value, format = "CODE128", height = 28, fontSize = 7 }) {
  const ref = useRef();
  useEffect(() => {
    if (!value || !ref.current) return;
    import("jsbarcode").then(({ default: JsBarcode }) => {
      try {
        JsBarcode(ref.current, value, {
          format, width: 1.2, height, displayValue: true,
          fontSize, margin: 1, textMargin: 1,
        });
      } catch {
        try {
          JsBarcode(ref.current, value, {
            format: "CODE128", width: 1.2, height, displayValue: true,
            fontSize, margin: 1, textMargin: 1,
          });
        } catch { /* invalid value */ }
      }
    });
  }, [value, format, height, fontSize]);
  return <svg ref={ref} />;
}

// QR code rendered as canvas
function QRImage({ value, size = 60 }) {
  const ref = useRef();
  useEffect(() => {
    if (!value || !ref.current) return;
    import("qrcode").then(QRCode => {
      QRCode.default.toCanvas(ref.current, value, {
        width: size, margin: 1, errorCorrectionLevel: "M",
        color: { dark: "#000", light: "#fff" },
      });
    });
  }, [value, size]);
  return <canvas ref={ref} />;
}

// Single label preview (screen or print)
function LabelPreview({ product, size, options, scale = 1 }) {
  const { showPrice, showSKU, showShopName, shopName, barcodeType } = options;
  const code = product.barcode || product.sku;
  const px = (mm) => Math.round(mm * 3.78 * scale); // mm → px at 96dpi
  const isQR = barcodeType === "qr";

  const labelH = px(size.h);
  const labelW = px(size.w);
  const fontSize = Math.max(5, Math.round(size.h * 0.13 * scale * 10) / 10);
  const barcodeH = Math.round(size.h * 0.38 * scale * 3.78);

  return (
    <div style={{ width: labelW, height: labelH, fontSize }}
      className="border border-gray-200 dark:border-gray-600 bg-white flex flex-col items-center justify-center overflow-hidden rounded-sm"
      style={{ width: labelW, height: labelH, fontSize, padding: px(1.5), gap: px(0.5), backgroundColor: "#fff" }}>
      {showShopName && (
        <div style={{ fontSize: Math.max(4, fontSize * 0.75), color: "#888", textAlign: "center", width: "100%", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
          {shopName}
        </div>
      )}
      <div style={{ fontSize, fontWeight: "bold", textAlign: "center", width: "100%", overflow: "hidden", lineHeight: 1.2, maxHeight: fontSize * 1.3 * 2, color: "#000" }}>
        {product.name}
      </div>
      {code ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: 1, width: "100%", overflow: "hidden" }}>
          {isQR
            ? <QRImage value={code} size={barcodeH} />
            : <BarcodeImage value={code} height={barcodeH} fontSize={Math.max(5, fontSize * 0.8)} />
          }
        </div>
      ) : (
        <div style={{ fontSize: Math.max(4, fontSize * 0.8), color: "#bbb", fontStyle: "italic", textAlign: "center" }}>No barcode</div>
      )}
      {showPrice && (
        <div style={{ fontSize: fontSize * 1.1, fontWeight: "bold", textAlign: "center", color: "#000" }}>
          Rs. {parseFloat(product.selling_price).toFixed(2)}
        </div>
      )}
      {showSKU && product.sku && (
        <div style={{ fontSize: Math.max(4, fontSize * 0.75), color: "#888", fontFamily: "monospace", textAlign: "center" }}>
          {product.sku}
        </div>
      )}
    </div>
  );
}

export default function BarcodeLabelsClient({ products, shopName }) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState({});
  const [labelSize, setLabelSize] = useState("50x30");
  const [barcodeType, setBarcodeType] = useState("barcode");
  const [showPrice, setShowPrice] = useState(true);
  const [showSKU, setShowSKU] = useState(true);
  const [showShopName, setShowShopName] = useState(true);
  const [activeTab, setActiveTab] = useState("select"); // select | preview

  const filtered = useMemo(() =>
    products.filter(p =>
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.sku ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode ?? "").toLowerCase().includes(search.toLowerCase())
    ), [products, search]);

  const selectedCount = Object.values(selected).reduce((s, q) => s + q, 0);
  const size = LABEL_SIZES.find(s => s.id === labelSize) ?? LABEL_SIZES[1];
  const options = { showPrice, showSKU, showShopName, shopName, barcodeType };

  // Flat list of labels to print
  const labelList = useMemo(() =>
    Object.entries(selected).flatMap(([id, qty]) => {
      const p = products.find(pr => pr.id === id);
      return p ? Array(qty).fill(p) : [];
    }), [selected, products]);

  function toggleAll() {
    if (Object.keys(selected).length === filtered.length && filtered.length > 0) {
      setSelected({});
    } else {
      const next = {};
      filtered.forEach(p => { next[p.id] = selected[p.id] ?? 1; });
      setSelected(next);
    }
  }

  function toggle(id) {
    setSelected(prev => {
      if (id in prev) { const n = { ...prev }; delete n[id]; return n; }
      return { ...prev, [id]: 1 };
    });
  }

  function setQty(id, delta) {
    setSelected(prev => ({ ...prev, [id]: Math.max(1, Math.min(99, (prev[id] ?? 1) + delta)) }));
  }

  async function printLabels() {
    if (labelList.length === 0) return;

    // Load libraries then generate print HTML
    const [{ default: JsBarcode }, QRCode] = await Promise.all([
      import("jsbarcode"),
      import("qrcode"),
    ]);

    const w = window.open("", "_blank", "width=900,height=700");
    const isQR = barcodeType === "qr";
    const mmToPt = (mm) => mm * 2.835;
    const labelW = mmToPt(size.w);
    const labelH = mmToPt(size.h);
    const barcodeH = Math.round(size.h * 0.35 * 2.835);

    // Generate all label HTML
    const labelsHtml = await Promise.all(labelList.map(async (p, i) => {
      const code = p.barcode || p.sku;
      let codeHtml = "";

      if (code) {
        if (isQR) {
          try {
            const dataUrl = await QRCode.default.toDataURL(code, { width: barcodeH, margin: 1, errorCorrectionLevel: "M" });
            codeHtml = `<div class="bc-wrap"><img src="${dataUrl}" style="height:${barcodeH}pt;width:auto;" /></div>`;
          } catch { codeHtml = `<div class="no-bc">Invalid QR</div>`; }
        } else {
          // Create SVG string via jsbarcode
          const svgNS = "http://www.w3.org/2000/svg";
          const svg = document.createElementNS(svgNS, "svg");
          document.body.appendChild(svg);
          try {
            JsBarcode(svg, code, { format: p.barcode ? "auto" : "CODE128", width: 1, height: barcodeH, displayValue: true, fontSize: 6, margin: 1, textMargin: 1 });
            codeHtml = `<div class="bc-wrap">${svg.outerHTML}</div>`;
          } catch {
            try { JsBarcode(svg, code, { format: "CODE128", width: 1, height: barcodeH, displayValue: true, fontSize: 6, margin: 1, textMargin: 1 }); codeHtml = `<div class="bc-wrap">${svg.outerHTML}</div>`; }
            catch { codeHtml = `<div class="no-bc">Invalid barcode</div>`; }
          }
          document.body.removeChild(svg);
        }
      } else {
        codeHtml = `<div class="no-bc">No barcode / SKU</div>`;
      }

      return `<div class="label">
        ${showShopName ? `<div class="shop">${shopName}</div>` : ""}
        <div class="name">${p.name}</div>
        ${codeHtml}
        ${showPrice ? `<div class="price">Rs. ${parseFloat(p.selling_price).toFixed(2)}</div>` : ""}
        ${showSKU && p.sku ? `<div class="sku">${p.sku}</div>` : ""}
      </div>`;
    }));

    w.document.write(`<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Barcode Labels — ${shopName}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:Arial,sans-serif;background:#fff}
  .sheet{display:flex;flex-wrap:wrap;gap:2pt;padding:10pt}
  .label{width:${labelW}pt;height:${labelH}pt;border:0.3pt solid #ddd;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2pt;overflow:hidden;gap:0.5pt;page-break-inside:avoid}
  .shop{font-size:5pt;color:#999;text-align:center;width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
  .name{font-size:6.5pt;font-weight:bold;text-align:center;width:100%;overflow:hidden;line-height:1.2;max-height:13pt}
  .bc-wrap{display:flex;align-items:center;justify-content:center;flex:1;width:100%;overflow:hidden}
  .bc-wrap svg,.bc-wrap img{max-width:100%;height:auto}
  .price{font-size:8pt;font-weight:bold;text-align:center;color:#000}
  .sku{font-size:5pt;color:#999;font-family:monospace;text-align:center}
  .no-bc{font-size:5pt;color:#bbb;font-style:italic;text-align:center}
  @media print{
    @page{margin:5mm;size:A4}
    body{print-color-adjust:exact;-webkit-print-color-adjust:exact}
    .label{border-color:transparent}
  }
</style></head>
<body><div class="sheet">${labelsHtml.join("")}</div>
<script>window.addEventListener("load",()=>{setTimeout(()=>window.print(),300)})<\/script>
</body></html>`);
    w.document.close();
  }

  // ── Render ──
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1C1C1E] shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Barcode Labels</h1>
            <p className="text-sm text-gray-500 mt-0.5">Select products → configure → generate & print</p>
          </div>
          <button onClick={printLabels} disabled={selectedCount === 0}
            className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white text-sm font-semibold rounded-xl transition-colors">
            <Printer className="w-4 h-4" />
            Generate & Print {selectedCount > 0 ? `(${selectedCount})` : ""}
          </button>
        </div>

        {/* Options */}
        <div className="flex flex-wrap gap-x-6 gap-y-2 items-center">
          {/* Label size */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">SIZE</span>
            <div className="flex gap-1">
              {LABEL_SIZES.map(s => (
                <button key={s.id} onClick={() => setLabelSize(s.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${labelSize === s.id ? "bg-violet-600 text-white" : "bg-gray-100 dark:bg-white/8 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/15"}`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Barcode type */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">TYPE</span>
            <div className="flex gap-1">
              <button onClick={() => setBarcodeType("barcode")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${barcodeType === "barcode" ? "bg-violet-600 text-white" : "bg-gray-100 dark:bg-white/8 text-gray-600 dark:text-gray-300 hover:bg-gray-200"}`}>
                <ScanLine className="w-3.5 h-3.5" /> Barcode
              </button>
              <button onClick={() => setBarcodeType("qr")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${barcodeType === "qr" ? "bg-violet-600 text-white" : "bg-gray-100 dark:bg-white/8 text-gray-600 dark:text-gray-300 hover:bg-gray-200"}`}>
                <QrCode className="w-3.5 h-3.5" /> QR Code
              </button>
            </div>
          </div>

          {/* Show toggles */}
          <div className="flex items-center gap-1 ml-auto">
            {[
              { label: "Price", v: showPrice, set: setShowPrice },
              { label: "SKU", v: showSKU, set: setShowSKU },
              { label: "Shop", v: showShopName, set: setShowShopName },
            ].map(t => (
              <button key={t.label} onClick={() => t.set(v => !v)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${t.v ? "bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300" : "bg-gray-100 dark:bg-white/8 text-gray-500 dark:text-gray-400"}`}>
                {t.v ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile tab switcher */}
      <div className="lg:hidden flex border-b border-gray-200 dark:border-white/10 shrink-0 bg-white dark:bg-[#1C1C1E]">
        <button onClick={() => setActiveTab("select")}
          className={`flex-1 py-2.5 text-sm font-semibold transition-colors border-b-2 ${activeTab === "select" ? "border-violet-600 text-violet-600" : "border-transparent text-gray-500"}`}>
          Select Products
        </button>
        <button onClick={() => setActiveTab("preview")}
          className={`flex-1 py-2.5 text-sm font-semibold transition-colors border-b-2 flex items-center justify-center gap-1.5 ${activeTab === "preview" ? "border-violet-600 text-violet-600" : "border-transparent text-gray-500"}`}>
          <Eye className="w-3.5 h-3.5" /> Preview {selectedCount > 0 && `(${selectedCount})`}
        </button>
      </div>

      {/* Body — two columns on desktop */}
      <div className="flex-1 min-h-0 flex">

        {/* Left — product list */}
        <div className={`flex flex-col border-r border-gray-100 dark:border-white/8 ${activeTab === "preview" ? "hidden lg:flex" : "flex"} lg:flex lg:w-[55%] xl:w-[50%]`}>
          {/* Search + select all */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-white/8 flex items-center gap-2 shrink-0">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, SKU, barcode…"
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
            <button onClick={toggleAll}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-white/10 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 shrink-0">
              {Object.keys(selected).length === filtered.length && filtered.length > 0
                ? <><CheckSquare className="w-3.5 h-3.5" /> All</>
                : <><Square className="w-3.5 h-3.5" /> All</>}
            </button>
            {Object.keys(selected).length > 0 && (
              <button onClick={() => setSelected({})} className="text-xs text-gray-400 hover:text-red-500 transition-colors shrink-0">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Product rows */}
          <div className="flex-1 overflow-y-auto divide-y divide-gray-50 dark:divide-white/5">
            {filtered.length === 0
              ? <p className="px-6 py-12 text-center text-sm text-gray-400">No products found</p>
              : filtered.map(p => {
                const isSel = p.id in selected;
                const qty = selected[p.id] ?? 1;
                const hasCode = !!(p.barcode || p.sku);
                return (
                  <div key={p.id} onClick={() => toggle(p.id)}
                    className={`px-4 py-3 flex items-center gap-3 cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-white/3 ${isSel ? "bg-violet-50 dark:bg-violet-500/5" : ""}`}>
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${isSel ? "bg-violet-600 border-violet-600" : "border-gray-300 dark:border-gray-600"}`}>
                      {isSel && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{p.name}</p>
                        {!hasCode && <span className="px-1.5 py-0.5 text-[10px] font-medium bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 rounded shrink-0">No barcode</span>}
                      </div>
                      <div className="flex gap-2 mt-0.5">
                        {p.sku && <span className="text-xs text-gray-400 font-mono">{p.sku}</span>}
                        {p.barcode && <span className="text-xs text-gray-400 font-mono">{p.barcode}</span>}
                        {p.categories?.name && <span className="text-xs text-gray-400">· {p.categories.name}</span>}
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 shrink-0">{formatCurrency(p.selling_price)}</p>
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
        <div className={`flex flex-col bg-gray-50 dark:bg-[#0a0a0a] ${activeTab === "select" ? "hidden lg:flex" : "flex"} lg:flex flex-1`}>
          <div className="px-4 py-3 border-b border-gray-200 dark:border-white/8 shrink-0 flex items-center justify-between bg-white dark:bg-[#111113]">
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">Live Preview</p>
              <p className="text-xs text-gray-400 mt-0.5">{labelList.length} label{labelList.length !== 1 ? "s" : ""} · {size.label}</p>
            </div>
            {selectedCount === 0 && <p className="text-xs text-gray-400 italic">Select products on the left</p>}
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {labelList.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-white/8 flex items-center justify-center">
                  <ScanLine className="w-7 h-7 text-gray-300 dark:text-gray-600" />
                </div>
                <p className="text-sm text-gray-400">Select products to preview labels</p>
                <p className="text-xs text-gray-300 dark:text-gray-600 max-w-xs">Products without a barcode or SKU will show a placeholder on the label</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-3 content-start">
                {labelList.map((p, i) => (
                  <LabelPreview key={`${p.id}-${i}`} product={p} size={size} options={options} scale={1.4} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
