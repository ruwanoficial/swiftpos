"use client";

import { useState, useMemo } from "react";
import { formatCurrency } from "@/lib/utils/format";
import { Search, Printer, ScanLine, CheckSquare, Square, X, Plus, Minus } from "lucide-react";

const LABEL_SIZES = [
  { id: "38x21", label: "38 × 21 mm", cols: 3, width: "38mm", height: "21mm" },
  { id: "50x30", label: "50 × 30 mm", cols: 2, width: "50mm", height: "30mm" },
  { id: "70x36", label: "70 × 36 mm", cols: 2, width: "70mm", height: "36mm" },
  { id: "100x50", label: "100 × 50 mm", cols: 1, width: "100mm", height: "50mm" },
];

export default function BarcodeLabelsClient({ products, shopName }) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState({}); // { product_id: qty }
  const [labelSize, setLabelSize] = useState("50x30");
  const [showPrice, setShowPrice] = useState(true);
  const [showSKU, setShowSKU] = useState(true);
  const [showShopName, setShowShopName] = useState(true);

  const filtered = useMemo(() =>
    products.filter(p =>
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode?.toLowerCase().includes(search.toLowerCase())
    ), [products, search]);

  const selectedCount = Object.values(selected).reduce((s, q) => s + q, 0);
  const selectedSize = LABEL_SIZES.find(s => s.id === labelSize) ?? LABEL_SIZES[1];

  function toggleAll() {
    if (Object.keys(selected).length === filtered.length) {
      setSelected({});
    } else {
      const next = {};
      filtered.forEach(p => { next[p.id] = selected[p.id] ?? 1; });
      setSelected(next);
    }
  }

  function toggle(id) {
    setSelected(prev => {
      if (id in prev) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: 1 };
    });
  }

  function setQty(id, delta) {
    setSelected(prev => {
      const cur = prev[id] ?? 0;
      const next = Math.max(1, Math.min(99, cur + delta));
      return { ...prev, [id]: next };
    });
  }

  function printLabels() {
    const labelProducts = Object.entries(selected).flatMap(([id, qty]) => {
      const p = products.find(pr => pr.id === id);
      if (!p) return [];
      return Array(qty).fill(p);
    });

    if (labelProducts.length === 0) return;

    const w = window.open("", "_blank", "width=900,height=700");
    const size = selectedSize;

    w.document.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Barcode Labels</title>
<script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Arial, sans-serif; background: white; }
  .sheet {
    display: flex;
    flex-wrap: wrap;
    gap: 2mm;
    padding: 5mm;
  }
  .label {
    width: ${size.width};
    height: ${size.height};
    border: 0.5pt solid #ccc;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 1.5mm;
    overflow: hidden;
    page-break-inside: avoid;
    gap: 0.5mm;
  }
  .label-shop { font-size: 5pt; color: #666; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%; }
  .label-name { font-size: 6pt; font-weight: bold; text-align: center; line-height: 1.2; overflow: hidden; width: 100%; max-height: 12pt; }
  .barcode-wrap { display: flex; align-items: center; justify-content: center; width: 100%; flex: 1; }
  .barcode-wrap svg { max-width: 100%; height: auto; }
  .label-price { font-size: 7pt; font-weight: bold; text-align: center; }
  .label-sku { font-size: 5pt; color: #888; text-align: center; font-family: monospace; }
  .no-barcode { font-size: 5pt; color: #999; text-align: center; font-style: italic; }
  @media print {
    @page { margin: 5mm; size: A4 portrait; }
    body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    .label { border-color: transparent; }
  }
</style>
</head>
<body>
<div class="sheet" id="sheet"></div>
<script>
const products = ${JSON.stringify(labelProducts)};
const showPrice = ${showPrice};
const showSKU = ${showSKU};
const showShopName = ${showShopName};
const shopName = ${JSON.stringify(shopName)};

const sheet = document.getElementById("sheet");

products.forEach((p, i) => {
  const div = document.createElement("div");
  div.className = "label";

  let html = "";
  if (showShopName) html += '<div class="label-shop">' + shopName + '</div>';
  html += '<div class="label-name">' + p.name + '</div>';

  if (p.barcode) {
    html += '<div class="barcode-wrap"><svg id="bc' + i + '"></svg></div>';
  } else if (p.sku) {
    html += '<div class="barcode-wrap"><svg id="bc' + i + '"></svg></div>';
  } else {
    html += '<div class="no-barcode">No barcode</div>';
  }

  if (showPrice) html += '<div class="label-price">Rs. ' + parseFloat(p.selling_price).toFixed(2) + '</div>';
  if (showSKU && p.sku) html += '<div class="label-sku">' + p.sku + '</div>';

  div.innerHTML = html;
  sheet.appendChild(div);

  const code = p.barcode || p.sku;
  if (code) {
    try {
      JsBarcode("#bc" + i, code, {
        format: p.barcode ? "auto" : "CODE128",
        width: 1.2,
        height: 28,
        displayValue: true,
        fontSize: 7,
        margin: 1,
        textMargin: 1,
      });
    } catch(e) {
      try {
        JsBarcode("#bc" + i, code, { format: "CODE128", width: 1.2, height: 28, displayValue: true, fontSize: 7, margin: 1, textMargin: 1 });
      } catch(e2) {
        document.getElementById("bc" + i).parentElement.innerHTML = '<div class="no-barcode">Invalid barcode</div>';
      }
    }
  }
});

window.onload = function() { window.print(); };
</script>
</body>
</html>`);

    w.document.close();
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1C1C1E] shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Barcode Labels</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Select products and print barcode label sheets</p>
          </div>
          <button
            onClick={printLabels}
            disabled={selectedCount === 0}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-gray-100 disabled:opacity-40 transition-colors">
            <Printer className="w-4 h-4" />
            Print {selectedCount > 0 ? `${selectedCount} Label${selectedCount !== 1 ? "s" : ""}` : "Labels"}
          </button>
        </div>

        {/* Options row */}
        <div className="flex flex-wrap gap-4 items-center">
          {/* Label size */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Size:</span>
            <div className="flex gap-1">
              {LABEL_SIZES.map(s => (
                <button key={s.id} onClick={() => setLabelSize(s.id)}
                  className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                    labelSize === s.id
                      ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                      : "bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/20"
                  }`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex gap-3 ml-auto">
            {[
              { label: "Price", value: showPrice, set: setShowPrice },
              { label: "SKU", value: showSKU, set: setShowSKU },
              { label: "Shop name", value: showShopName, set: setShowShopName },
            ].map(t => (
              <button key={t.label} onClick={() => t.set(v => !v)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  t.value
                    ? "bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-400"
                    : "bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400"
                }`}>
                {t.value ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {/* Search + select all */}
        <div className="px-6 py-3 border-b border-gray-100 dark:border-white/10 flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-900" />
          </div>
          <button onClick={toggleAll}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-white/10 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
            {Object.keys(selected).length === filtered.length && filtered.length > 0
              ? <><CheckSquare className="w-3.5 h-3.5" /> Deselect all</>
              : <><Square className="w-3.5 h-3.5" /> Select all</>
            }
          </button>
          {Object.keys(selected).length > 0 && (
            <button onClick={() => setSelected({})}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-500 transition-colors">
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        <div className="divide-y divide-gray-50 dark:divide-white/5">
          {filtered.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-gray-400">No products found</p>
          ) : filtered.map(p => {
            const isSelected = p.id in selected;
            const qty = selected[p.id] ?? 1;
            const hasBarcode = !!(p.barcode || p.sku);

            return (
              <div key={p.id}
                className={`px-6 py-3.5 flex items-center gap-4 transition-colors hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer ${
                  isSelected ? "bg-violet-50 dark:bg-violet-500/5" : ""
                }`}
                onClick={() => toggle(p.id)}>

                {/* Checkbox */}
                <div className={`w-5 h-5 rounded flex items-center justify-center border-2 shrink-0 transition-colors ${
                  isSelected
                    ? "bg-violet-600 border-violet-600"
                    : "border-gray-300 dark:border-gray-600"
                }`}>
                  {isSelected && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                </div>

                {/* Product info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{p.name}</p>
                    {!hasBarcode && (
                      <span className="px-1.5 py-0.5 text-[10px] font-medium bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 rounded">
                        No barcode
                      </span>
                    )}
                  </div>
                  <div className="flex gap-3 mt-0.5">
                    {p.sku && <span className="text-xs text-gray-400 font-mono">{p.sku}</span>}
                    {p.barcode && <span className="text-xs text-gray-400 font-mono">{p.barcode}</span>}
                    {p.categories?.name && <span className="text-xs text-gray-400">{p.categories.name}</span>}
                  </div>
                </div>

                <p className="text-sm font-semibold text-gray-900 dark:text-white shrink-0">{formatCurrency(p.selling_price)}</p>

                {/* Quantity selector */}
                {isSelected && (
                  <div className="flex items-center gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
                    <button onClick={() => setQty(p.id, -1)}
                      className="w-6 h-6 rounded-lg border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-gray-900 dark:text-white">{qty}</span>
                    <button onClick={() => setQty(p.id, 1)}
                      className="w-6 h-6 rounded-lg border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
