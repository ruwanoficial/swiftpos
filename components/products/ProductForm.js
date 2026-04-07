"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

const UNITS = ["piece", "kg", "g", "liter", "ml", "box", "pack", "pair", "dozen", "meter", "cm"];

export default function ProductForm({ product, categories, onSave, onDelete, saving }) {
  const router = useRouter();
  const isEdit = !!product;

  const [trackStock, setTrackStock] = useState(product?.track_stock ?? true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.target);
    // Checkboxes that are unchecked don't appear in FormData — add them explicitly
    if (!formData.get("track_stock")) formData.set("track_stock", "off");
    if (!formData.get("is_active")) formData.set("is_active", "off");
    if (!formData.get("show_on_pos")) formData.set("show_on_pos", "off");
    if (!formData.get("show_on_storefront")) formData.set("show_on_storefront", "off");
    if (!formData.get("is_featured")) formData.set("is_featured", "off");

    const result = await onSave(formData);
    if (result?.error) setError(result.error);
  }

  async function handleDelete() {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    setDeleting(true);
    await onDelete();
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left column — main info */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Basic info */}
          <Section title="Basic information">
            <Input label="Product name" name="name" defaultValue={product?.name} required placeholder="e.g. Coca Cola 330ml" />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Short description" name="short_description" defaultValue={product?.short_description} placeholder="For POS display" />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">Category</label>
                <select name="category_id" defaultValue={product?.category_id ?? ""} className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900">
                  <option value="">No category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                defaultValue={product?.description}
                rows={3}
                placeholder="Full product description..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 resize-none"
              />
            </div>
          </Section>

          {/* Pricing */}
          <Section title="Pricing">
            <div className="grid grid-cols-3 gap-4">
              <Input label="Selling price (Rs.)" name="selling_price" type="number" step="0.01" min="0" defaultValue={product?.selling_price ?? ""} required placeholder="0.00" />
              <Input label="Cost price (Rs.)" name="cost_price" type="number" step="0.01" min="0" defaultValue={product?.cost_price ?? ""} placeholder="0.00" hint="What you paid" />
              <Input label="Compare at (Rs.)" name="compare_at_price" type="number" step="0.01" min="0" defaultValue={product?.compare_at_price ?? ""} placeholder="0.00" hint="'Was' price" />
            </div>
          </Section>

          {/* Inventory */}
          <Section title="Inventory">
            <div className="grid grid-cols-2 gap-4">
              <Input label="SKU" name="sku" defaultValue={product?.sku} placeholder="e.g. COKE-330" />
              <Input label="Barcode" name="barcode" defaultValue={product?.barcode} placeholder="EAN / UPC" />
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                name="track_stock"
                id="track_stock"
                defaultChecked={product?.track_stock ?? true}
                onChange={(e) => setTrackStock(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 accent-gray-900"
              />
              <label htmlFor="track_stock" className="text-sm font-medium text-gray-700">Track stock quantity</label>
            </div>
            {trackStock && (
              <div className="grid grid-cols-3 gap-4">
                <Input label="Stock quantity" name="stock_quantity" type="number" min="0" defaultValue={product?.stock_quantity ?? 0} />
                <Input label="Low stock alert" name="low_stock_threshold" type="number" min="0" defaultValue={product?.low_stock_threshold ?? 5} hint="Alert below this" />
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">Unit</label>
                  <select name="unit" defaultValue={product?.unit ?? "piece"} className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900">
                    {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>
            )}
          </Section>
        </div>

        {/* Right column — settings */}
        <div className="flex flex-col gap-6">
          <Section title="Visibility">
            <div className="flex flex-col gap-3">
              <Toggle name="is_active" label="Active" description="Visible and available for sale" defaultChecked={product?.is_active ?? true} />
              <Toggle name="show_on_pos" label="Show on POS" description="Appears in the POS terminal" defaultChecked={product?.show_on_pos ?? true} />
              <Toggle name="show_on_storefront" label="Show on storefront" description="Visible on your public website" defaultChecked={product?.show_on_storefront ?? true} />
              <Toggle name="is_featured" label="Featured" description="Highlighted on storefront homepage" defaultChecked={product?.is_featured ?? false} />
            </div>
          </Section>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            <Button type="submit" loading={saving} className="w-full">
              {isEdit ? "Save changes" : "Create product"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.back()} className="w-full">
              Cancel
            </Button>
            {isEdit && (
              <Button type="button" variant="danger" loading={deleting} onClick={handleDelete} className="w-full">
                Delete product
              </Button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h2 className="text-sm font-semibold text-gray-900 mb-4">{title}</h2>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}

function Toggle({ name, label, description, defaultChecked }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <div className="relative mt-0.5">
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
          className="sr-only"
        />
        <div
          onClick={() => setChecked(!checked)}
          className={`w-9 h-5 rounded-full transition-colors cursor-pointer ${checked ? "bg-gray-900" : "bg-gray-200"}`}
        >
          <div className={`w-3.5 h-3.5 bg-white rounded-full shadow transition-transform mt-0.75 mx-0.75 ${checked ? "translate-x-4" : "translate-x-0"}`}
            style={{ margin: "3px", transform: checked ? "translateX(16px)" : "translateX(0)" }}
          />
        </div>
      </div>
      <div>
        <p className="text-sm font-medium text-gray-700">{label}</p>
        <p className="text-xs text-gray-400">{description}</p>
      </div>
    </label>
  );
}
