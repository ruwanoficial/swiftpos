"use client";

import { useState, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Upload, Download, X, CheckCircle2, AlertCircle, FileText } from "lucide-react";

const CSV_TEMPLATE = `name,sku,barcode,category_name,cost_price,selling_price,stock_quantity,unit,description
Coca-Cola 330ml,BEV-COC-330,1234567890,Beverages,80,120,50,pcs,Ice cold Coca-Cola 330ml can
Dilmah Tea 100g,BEV-DIL-100,,Beverages,250,350,30,pcs,Premium Ceylon tea`;

export default function CSVImportModal({ onClose }) {
  const router = useRouter();
  const fileRef = useRef(null);
  const [stage, setStage] = useState("upload"); // upload | preview | importing | done
  const [rows, setRows] = useState([]);
  const [errors, setErrors] = useState([]);
  const [result, setResult] = useState(null);
  const [isPending, startTransition] = useTransition();

  function downloadTemplate() {
    const blob = new Blob([CSV_TEMPLATE], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "swift-pos-product-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) return { rows: [], errors: ["CSV file is empty or has no data rows"] };

    const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/\s+/g, "_"));
    const required = ["name", "selling_price"];
    const missing = required.filter(r => !headers.includes(r));
    if (missing.length) return { rows: [], errors: [`Missing required columns: ${missing.join(", ")}`] };

    const parsed = [];
    const errs = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = parseCSVLine(lines[i]);
      if (cols.length !== headers.length) {
        errs.push(`Row ${i + 1}: Column count mismatch (expected ${headers.length}, got ${cols.length})`);
        continue;
      }
      const row = {};
      headers.forEach((h, idx) => { row[h] = cols[idx]?.trim() ?? ""; });

      if (!row.name) { errs.push(`Row ${i + 1}: Name is required`); continue; }
      if (!row.selling_price || isNaN(parseFloat(row.selling_price))) {
        errs.push(`Row ${i + 1}: Invalid selling price`); continue;
      }

      parsed.push({
        name: row.name,
        sku: row.sku || null,
        barcode: row.barcode || null,
        category_name: row.category_name || null,
        cost_price: parseFloat(row.cost_price) || 0,
        selling_price: parseFloat(row.selling_price),
        stock_quantity: parseInt(row.stock_quantity) || 0,
        unit: row.unit || "pcs",
        description: row.description || null,
      });
    }

    return { rows: parsed, errors: errs };
  }

  function parseCSVLine(line) {
    const result = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"') { inQuotes = !inQuotes; }
      else if (line[i] === "," && !inQuotes) { result.push(cur); cur = ""; }
      else { cur += line[i]; }
    }
    result.push(cur);
    return result;
  }

  function handleFile(file) {
    if (!file) return;
    if (!file.name.endsWith(".csv")) { setErrors(["Please upload a .csv file"]); return; }
    const reader = new FileReader();
    reader.onload = e => {
      const { rows: parsed, errors: errs } = parseCSV(e.target.result);
      setRows(parsed);
      setErrors(errs);
      setStage("preview");
    };
    reader.readAsText(file);
  }

  async function handleImport() {
    if (rows.length === 0) return;
    setStage("importing");

    try {
      const res = await fetch("/api/products/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products: rows }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Import failed");
      setResult(data);
      setStage("done");
      startTransition(() => router.refresh());
    } catch (err) {
      setErrors([err.message]);
      setStage("preview");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10 shrink-0">
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white">Import Products from CSV</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Bulk add products by uploading a spreadsheet</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {stage === "upload" && (
            <div className="space-y-5">
              {/* Template download */}
              <div className="flex items-center justify-between p-4 bg-violet-50 dark:bg-violet-500/10 rounded-xl">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-violet-900 dark:text-violet-300">Download the template first</p>
                    <p className="text-xs text-violet-700 dark:text-violet-400">Fill in your products and re-upload</p>
                  </div>
                </div>
                <button onClick={downloadTemplate}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 text-white text-xs font-semibold rounded-lg hover:bg-violet-700 transition-colors">
                  <Download className="w-3.5 h-3.5" />
                  Template
                </button>
              </div>

              {/* CSV columns info */}
              <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4">
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">CSV Columns</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { col: "name", note: "required" },
                    { col: "selling_price", note: "required, numbers only" },
                    { col: "sku", note: "optional" },
                    { col: "barcode", note: "optional, EAN/UPC" },
                    { col: "category_name", note: "optional, must match existing" },
                    { col: "cost_price", note: "optional, default 0" },
                    { col: "stock_quantity", note: "optional, default 0" },
                    { col: "unit", note: "optional, default 'pcs'" },
                    { col: "description", note: "optional" },
                  ].map(c => (
                    <div key={c.col} className="flex items-baseline gap-1.5">
                      <code className="text-xs font-mono text-violet-600 dark:text-violet-400">{c.col}</code>
                      <span className="text-xs text-gray-400">{c.note}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Drop zone */}
              <div
                onClick={() => fileRef.current?.click()}
                className="border-2 border-dashed border-gray-200 dark:border-white/10 rounded-xl p-10 text-center cursor-pointer hover:border-violet-400 dark:hover:border-violet-500/50 hover:bg-violet-50 dark:hover:bg-violet-500/5 transition-colors">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                <p className="font-medium text-gray-700 dark:text-gray-300 text-sm">Click to upload CSV</p>
                <p className="text-xs text-gray-400 mt-1">or drag and drop</p>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={e => handleFile(e.target.files?.[0])}
                />
              </div>

              {errors.length > 0 && (
                <div className="bg-red-50 dark:bg-red-500/10 rounded-xl px-4 py-3">
                  {errors.map((e, i) => (
                    <p key={i} className="text-sm text-red-600 dark:text-red-400">{e}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          {stage === "preview" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="font-semibold text-gray-900 dark:text-white text-sm">{rows.length} products ready to import</span>
                </div>
                <button onClick={() => { setStage("upload"); setRows([]); setErrors([]); }}
                  className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                  Upload different file
                </button>
              </div>

              {errors.length > 0 && (
                <div className="bg-amber-50 dark:bg-amber-500/10 rounded-xl px-4 py-3 space-y-1">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">Rows with errors were skipped:</p>
                  {errors.map((e, i) => <p key={i} className="text-xs text-amber-700 dark:text-amber-400">{e}</p>)}
                </div>
              )}

              <div className="border border-gray-200 dark:border-white/10 rounded-xl overflow-hidden max-h-72 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50 dark:bg-white/5 sticky top-0">
                    <tr>
                      {["Name", "SKU", "Category", "Cost", "Price", "Stock", "Unit"].map(h => (
                        <th key={h} className="text-left px-3 py-2 font-semibold text-gray-500 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                    {rows.map((r, i) => (
                      <tr key={i} className="hover:bg-gray-50 dark:hover:bg-white/5">
                        <td className="px-3 py-2 font-medium text-gray-900 dark:text-white max-w-[180px] truncate">{r.name}</td>
                        <td className="px-3 py-2 text-gray-400 font-mono">{r.sku ?? "—"}</td>
                        <td className="px-3 py-2 text-gray-500">{r.category_name ?? "—"}</td>
                        <td className="px-3 py-2 text-gray-500">Rs. {r.cost_price}</td>
                        <td className="px-3 py-2 font-semibold text-gray-900 dark:text-white">Rs. {r.selling_price}</td>
                        <td className="px-3 py-2 text-gray-500">{r.stock_quantity}</td>
                        <td className="px-3 py-2 text-gray-500">{r.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {stage === "importing" && (
            <div className="flex flex-col items-center py-12 text-center">
              <div className="w-12 h-12 rounded-full border-4 border-violet-200 border-t-violet-600 animate-spin mb-4" />
              <p className="font-semibold text-gray-900 dark:text-white">Importing {rows.length} products…</p>
              <p className="text-sm text-gray-500 mt-1">This may take a moment</p>
            </div>
          )}

          {stage === "done" && result && (
            <div className="flex flex-col items-center py-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Import Complete</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {result.created} product{result.created !== 1 ? "s" : ""} created
                  {result.skipped > 0 ? `, ${result.skipped} skipped (duplicate SKU)` : ""}
                </p>
              </div>
              <button onClick={onClose}
                className="px-6 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl text-sm font-bold hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors">
                Done
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        {(stage === "upload" || stage === "preview") && (
          <div className="px-6 py-4 border-t border-gray-100 dark:border-white/10 shrink-0 flex gap-3">
            <button onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5">
              Cancel
            </button>
            {stage === "preview" && (
              <button onClick={handleImport} disabled={rows.length === 0}
                className="flex-1 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl text-sm font-bold hover:bg-gray-700 dark:hover:bg-gray-100 disabled:opacity-40 transition-colors">
                Import {rows.length} Products
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
