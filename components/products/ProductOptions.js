"use client";
import { useState } from "react";
import { Plus, Pencil, Layers } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
const fields = {
  name: "Option name",
  sku: "SKU",
  barcode: "Barcode",
  selling_price: "Selling price",
  cost_price: "Cost",
  compare_at_price: "Original price",
  stock_quantity: "Available stock",
};
export default function ProductOptions({ product, options, onChange }) {
  const [editing, edit] = useState(null),
    [saving, setSaving] = useState(false),
    [error, warn] = useState("");
  const blocked =
    !options.length && product.track_stock && product.stock_quantity > 0;
  function open(row) {
    warn("");
    edit(row);
  }
  async function save(e) {
    e.preventDefault();
    if (saving) return;
    const form = new FormData(e.currentTarget);
    const text = (key) => String(form.get(key) || "").trim();
    const name = text("name");
    if (
      !name ||
      options.some(
        (v) =>
          v.id !== editing.id && v.name.toLowerCase() === name.toLowerCase(),
      )
    )
      return warn("Choose a unique size or colour name.");
    const data = {
      name,
      sku: text("sku") || null,
      barcode: text("barcode") || null,
      selling_price: Number(text("selling_price")),
      cost_price: Number(text("cost_price")),
      compare_at_price: text("compare_at_price")
        ? Number(text("compare_at_price"))
        : null,
      stock_quantity: Number(text("stock_quantity")),
    };
    setSaving(true);
    warn("");
    try {
      const db = createClient();
      const table = db.from("product_variants");
      const saveQuery = editing.id
        ? table
            .update(data)
            .eq("shop_id", product.shop_id)
            .eq("product_id", product.id)
            .eq("id", editing.id)
            .eq("stock_quantity", editing.stock_quantity)
        : table.insert({
            ...data,
            shop_id: product.shop_id,
            product_id: product.id,
            is_active: true,
          });
      const result = await saveQuery.select("*").single();
      if (result.error) throw result.error;
      onChange(
        editing.id
          ? options.map((v) => (v.id === editing.id ? result.data : v))
          : [...options, result.data],
      );
      edit(null);
    } catch {
      warn(
        "Could not save. Stock may have changed. Reload before trying again.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <details
      open={options.length > 0}
      className="p-5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 mb-5 rounded-xl text-sm"
    >
      <summary className="cursor-pointer font-semibold">
        <Layers className="inline mr-2" size={17} />
        Sizes, colours & options ({options.length})
      </summary>
      <p className="my-3">
        Create one option per combination, such as Sand / M. Active options
        replace the base item at checkout and in the POS. Save options
        separately from product details.
      </p>
      {!product.track_stock && (
        <p className="mb-3">
          Stock tracking is off. Enable it in the product form and save to
          enforce stock limits.
        </p>
      )}
      {blocked && (
        <p>
          Existing stock is on the base product. To keep it available, create a
          separate product with zero base stock for sizes and colours.
        </p>
      )}
      {options.map((v) => (
        <div
          className="flex items-center flex-wrap gap-4 border-t py-3"
          key={v.id}
        >
          <strong className="mr-auto">{v.name}</strong>
          <span>{v.selling_price}</span>
          <span>{v.stock_quantity} units</span>
          <button type="button" disabled={!!editing} onClick={() => open(v)}>
            <Pencil size={14} className="inline" /> Edit
          </button>
        </div>
      ))}
      {!editing && !blocked && (
        <button
          type="button"
          className="text-violet-600 font-semibold"
          onClick={() =>
            open({
              selling_price: product.selling_price,
              cost_price: product.cost_price,
              stock_quantity: 0,
            })
          }
        >
          <Plus size={16} className="inline" /> Add option
        </button>
      )}
      {editing && (
        <form onSubmit={save} className="grid gap-3 md:grid-cols-3">
          {Object.entries(fields).map(([key, label]) => {
            const numeric = key.includes("price") || key === "stock_quantity";
            return (
              <label key={key}>
                {label}
                <input
                  className="block w-full border rounded-lg px-3 py-2 bg-transparent mt-1"
                  name={key}
                  defaultValue={editing[key] ?? ""}
                  maxLength={100}
                  type={numeric ? "number" : "text"}
                  step={key === "stock_quantity" ? 1 : 0.01}
                  min={0}
                  required={[
                    "name",
                    "selling_price",
                    "stock_quantity",
                  ].includes(key)}
                />
              </label>
            );
          })}
          <div className="col-span-full flex gap-4">
            <button
              type="submit"
              className="bg-violet-600 text-white px-4 py-2 rounded-lg"
              disabled={saving}
            >
              Save option
            </button>
            <button type="button" disabled={saving} onClick={() => open(null)}>
              Cancel
            </button>
          </div>
          {error && (
            <p role="alert" className="col-span-full text-rose-600">
              {error}
            </p>
          )}
        </form>
      )}
    </details>
  );
}
