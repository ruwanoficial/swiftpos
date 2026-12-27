"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { Upload, X, ImageIcon, Star, ChevronDown, ChevronUp, ShieldCheck, RefreshCw } from "lucide-react";

// Generate a random EAN-13 barcode (12 digits + check digit)
function generateEAN13() {
  const digits = Array.from({ length: 12 }, () => Math.floor(Math.random() * 10));
  const checksum = digits.reduce((sum, d, i) => sum + d * (i % 2 === 0 ? 1 : 3), 0);
  const check = (10 - (checksum % 10)) % 10;
  return [...digits, check].join("");
}

const UNITS = ["piece", "kg", "g", "liter", "ml", "box", "pack", "pair", "dozen", "meter", "cm"];
const WARRANTY_DURATIONS = [
  { label: "No warranty", value: "" },
  { label: "1 month", value: "1" },
  { label: "3 months", value: "3" },
  { label: "6 months", value: "6" },
  { label: "1 year", value: "12" },
  { label: "2 years", value: "24" },
  { label: "3 years", value: "36" },
  { label: "5 years", value: "60" },
  { label: "Lifetime", value: "9999" },
];

export default function ProductForm({ product, categories, brands = [], onSave, onDelete, saving }) {
  const router = useRouter();
  const isEdit = !!product;

  const [trackStock, setTrackStock] = useState(product?.track_stock ?? true);
  const [hasWarranty, setHasWarranty] = useState(!!(product?.warranty_info || product?.warranty_months));
  const [showSeo, setShowSeo] = useState(false);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Images
  const [images, setImages] = useState(
    product?.product_images
      ? product.product_images.sort((a, b) => a.sort_order - b.sort_order).map(img => ({ url: img.url, uploading: false, id: img.id }))
      : []
  );
  const [uploadingImages, setUploadingImages] = useState(false);
  const fileInputRef = useRef();

  // Live margin calc
  const [sellingPrice, setSellingPrice] = useState(product?.selling_price ?? "");
  const [costPrice, setCostPrice] = useState(product?.cost_price ?? "");
  const [barcode, setBarcode] = useState(product?.barcode ?? "");
  const margin = sellingPrice && costPrice && parseFloat(sellingPrice) > 0
    ? (((parseFloat(sellingPrice) - parseFloat(costPrice)) / parseFloat(sellingPrice)) * 100).toFixed(1)
    : null;

  async function uploadImages(files) {
    if (!files.length) return;
    setUploadingImages(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const newImages = [];

    for (const file of files) {
      const ext = file.name.split(".").pop().toLowerCase();
      const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(path, file, { contentType: file.type, upsert: false });

      if (!uploadError) {
        const { data: { publicUrl } } = supabase.storage.from("product-images").getPublicUrl(path);
        newImages.push({ url: publicUrl, uploading: false });
      }
    }

    setImages(prev => [...prev, ...newImages]);
    setUploadingImages(false);
  }

  function handleFileChange(e) {
    const files = Array.from(e.target.files ?? []);
    uploadImages(files);
    e.target.value = "";
  }

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith("image/"));
    uploadImages(files);
  }, []);

  function removeImage(idx) {
    setImages(prev => prev.filter((_, i) => i !== idx));
  }

  function setPrimary(idx) {
    setImages(prev => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      return [item, ...next];
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.target);

    // Checkboxes
    if (!formData.get("track_stock")) formData.set("track_stock", "off");
    if (!formData.get("is_active")) formData.set("is_active", "off");
    if (!formData.get("show_on_pos")) formData.set("show_on_pos", "off");
    if (!formData.get("show_on_storefront")) formData.set("show_on_storefront", "off");
    if (!formData.get("is_featured")) formData.set("is_featured", "off");

    // Attach image URLs
    images.forEach(img => formData.append("image_url", img.url));

    const result = await onSave(formData);
    if (result?.error) setError(result.error);
  }

  async function handleDelete() {
    if (!confirm("Delete this product? Items linked to prior orders will be deactivated instead.")) return;
    setDeleting(true);
    try { const result=await onDelete(); if(result?.error)setError(result.error); } finally { setDeleting(false); }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── LEFT COLUMN ── */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Basic info */}
          <Section title="Basic information">
            <Input label="Product name *" name="name" defaultValue={product?.name} required placeholder="e.g. Samsung Galaxy A55" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                <select name="category_id" defaultValue={product?.category_id ?? ""}
                  className="h-10 w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500">
                  <option value="">— No category —</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Brand</label>
                <select name="brand_id" defaultValue={product?.brand_id ?? ""}
                  className="h-10 w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500">
                  <option value="">— No brand —</option>
                  {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            </div>
            <Input label="Short description" name="short_description" defaultValue={product?.short_description} placeholder="Brief summary for POS display" />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Full description</label>
              <textarea name="description" defaultValue={product?.description} rows={4}
                placeholder="Detailed product description shown on storefront..."
                className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none" />
            </div>
          </Section>

          {/* Images */}
          <Section title="Product images">
            {/* Drop zone */}
            <div
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-200 dark:border-white/10 rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-violet-400 dark:hover:border-violet-500 hover:bg-violet-50/50 dark:hover:bg-violet-500/5 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-white/8 flex items-center justify-center group-hover:bg-violet-100 dark:group-hover:bg-violet-500/15 transition-colors">
                {uploadingImages
                  ? <svg className="w-5 h-5 text-violet-500 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
                  : <Upload className="w-5 h-5 text-gray-400 group-hover:text-violet-500 transition-colors" />
                }
              </div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{uploadingImages ? "Uploading…" : "Drop images here or click to upload"}</p>
              <p className="text-xs text-gray-400">PNG, JPG, WebP — multiple allowed</p>
              <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileChange} />
            </div>

            {/* Image grid */}
            {images.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-1">
                {images.map((img, idx) => (
                  <div key={idx} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <div className="absolute top-1.5 left-1.5 bg-violet-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5" /> Primary
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100">
                      {idx !== 0 && (
                        <button type="button" onClick={() => setPrimary(idx)}
                          className="p-1.5 bg-white/90 rounded-lg text-violet-600 hover:bg-white text-xs font-semibold" title="Set as primary">
                          <Star className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button type="button" onClick={() => removeImage(idx)}
                        className="p-1.5 bg-white/90 rounded-lg text-red-600 hover:bg-white" title="Remove">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Section>

          {/* Pricing */}
          <Section title="Pricing">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Input label="Selling price (Rs.) *" name="selling_price" type="number" step="0.01" min="0"
                  defaultValue={product?.selling_price ?? ""} required placeholder="0.00"
                  onChange={e => setSellingPrice(e.target.value)} />
              </div>
              <div>
                <Input label="Cost price (Rs.)" name="cost_price" type="number" step="0.01" min="0"
                  defaultValue={product?.cost_price ?? ""} placeholder="0.00" hint="What you paid"
                  onChange={e => setCostPrice(e.target.value)} />
              </div>
              <Input label="Compare at (Rs.)" name="compare_at_price" type="number" step="0.01" min="0"
                defaultValue={product?.compare_at_price ?? ""} placeholder="0.00" hint="Crossed-out 'was' price" />
            </div>
            {margin !== null && (
              <div className={`flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-xl ${parseFloat(margin) >= 0 ? "bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400" : "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400"}`}>
                <span>Profit margin: {margin}%</span>
                <span className="text-xs opacity-60">({sellingPrice && costPrice ? `Rs. ${(parseFloat(sellingPrice) - parseFloat(costPrice)).toFixed(2)} profit per unit` : ""})</span>
              </div>
            )}
          </Section>

          {/* Inventory */}
          <Section title="Inventory & shipping">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="SKU" name="sku" defaultValue={product?.sku} placeholder="e.g. PHONE-SAM-A55" />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Barcode</label>
                <div className="flex gap-2">
                  <input
                    name="barcode"
                    value={barcode}
                    onChange={e => setBarcode(e.target.value)}
                    placeholder="EAN-13 / UPC / CODE128"
                    className="h-10 flex-1 rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setBarcode(generateEAN13())}
                    title="Auto-generate barcode"
                    className="h-10 px-3 rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 text-gray-500 dark:text-gray-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400 hover:border-violet-300 dark:hover:border-violet-500/30 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Click <RefreshCw className="inline w-3 h-3" /> to auto-generate an EAN-13 barcode</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Unit of measure</label>
                <select name="unit" defaultValue={product?.unit ?? "piece"}
                  className="h-10 w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500">
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <Input label="Weight (grams)" name="weight" type="number" step="0.1" min="0"
                defaultValue={product?.weight ?? ""} placeholder="e.g. 250" hint="For shipping calculations" />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <input type="checkbox" name="track_stock" id="track_stock"
                defaultChecked={product?.track_stock ?? true}
                onChange={e => setTrackStock(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 accent-violet-600" />
              <label htmlFor="track_stock" className="text-sm font-medium text-gray-700 dark:text-gray-300">Track stock quantity</label>
            </div>

            {trackStock && product?.options?.length>0 ? <div><input type="hidden" name="stock_quantity" value={product.stock_quantity??0}/>Update each size or colour in the options panel above.</div> : trackStock && (
              <div className="grid grid-cols-2 gap-4 pl-7">
                <Input label="Stock quantity" name="stock_quantity" type="number" min="0"
                  defaultValue={product?.stock_quantity ?? 0} />
                <Input label="Low stock alert" name="low_stock_threshold" type="number" min="0"
                  defaultValue={product?.low_stock_threshold ?? 5} hint="Alert when below this" />
              </div>
            )}
          </Section>

          {/* Warranty */}
          <Section title="Warranty">
            <div className="flex items-center gap-3">
              <input type="checkbox" id="has_warranty"
                checked={hasWarranty}
                onChange={e => setHasWarranty(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 accent-violet-600" />
              <label htmlFor="has_warranty" className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-violet-500" />
                This product comes with a warranty
              </label>
            </div>
            {hasWarranty && (
              <div className="pl-7 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Warranty duration</label>
                  <select name="warranty_months" defaultValue={product?.warranty_months ?? ""}
                    className="h-10 w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500">
                    {WARRANTY_DURATIONS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Warranty details</label>
                  <textarea name="warranty_info" defaultValue={product?.warranty_info ?? ""} rows={2}
                    placeholder="e.g. Manufacturer warranty, covers defects. Contact us for claims."
                    className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none" />
                </div>
              </div>
            )}
          </Section>

          {/* SEO — collapsible */}
          <div className="bg-white dark:bg-[#111113] rounded-xl border border-gray-200 dark:border-white/8 overflow-hidden">
            <button type="button" onClick={() => setShowSeo(s => !s)}
              className="w-full flex items-center justify-between px-5 py-4 text-sm font-semibold text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/3 transition-colors">
              <span>SEO & storefront meta</span>
              {showSeo ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </button>
            {showSeo && (
              <div className="px-5 pb-5 flex flex-col gap-4 border-t border-gray-100 dark:border-white/8 pt-4">
                <Input label="Meta title" name="meta_title" defaultValue={product?.meta_title}
                  placeholder="Page title for Google (60 chars)" hint="Leave blank to use product name" />
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Meta description</label>
                  <textarea name="meta_description" defaultValue={product?.meta_description} rows={2}
                    placeholder="Short description for Google search results (160 chars)..."
                    className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="flex flex-col gap-6">

          {/* Visibility */}
          <Section title="Visibility & status">
            <div className="flex flex-col gap-3">
              <Toggle name="is_active" label="Active" description="Available for sale" defaultChecked={product?.is_active ?? true} />
              <Toggle name="show_on_pos" label="Show on POS" description="Appears in POS terminal" defaultChecked={product?.show_on_pos ?? true} />
              <Toggle name="show_on_storefront" label="Show on storefront" description="Visible on your website" defaultChecked={product?.show_on_storefront ?? true} />
              <Toggle name="is_featured" label="Featured" description="Highlighted on homepage" defaultChecked={product?.is_featured ?? false} />
            </div>
          </Section>

          {/* Image summary */}
          {images.length === 0 && (
            <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl p-4 flex gap-3">
              <ImageIcon className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">No images yet. Products with images sell better on your storefront.</p>
            </div>
          )}
          {images.length > 0 && (
            <div className="bg-white dark:bg-[#111113] rounded-xl border border-gray-200 dark:border-white/8 p-4">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">{images.length} image{images.length !== 1 ? "s" : ""}</p>
              <img src={images[0].url} alt="Primary" className="w-full aspect-square object-cover rounded-lg mb-2" />
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-1.5">
                  {images.slice(1).map((img, i) => (
                    <img key={i} src={img.url} alt="" className="aspect-square object-cover rounded-md" />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-3">
            {error && <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 px-3 py-2.5 rounded-xl">{error}</p>}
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
    <div className="bg-white dark:bg-[#111113] rounded-xl border border-gray-200 dark:border-white/8 p-5">
      <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">{title}</h2>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}

function Toggle({ name, label, description, defaultChecked }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <div className="relative mt-0.5 shrink-0">
        <input type="checkbox" name={name} checked={checked}
          onChange={e => setChecked(e.target.checked)} className="sr-only" />
        <div onClick={() => setChecked(!checked)}
          className={`w-9 h-5 rounded-full transition-colors cursor-pointer ${checked ? "bg-violet-600" : "bg-gray-200 dark:bg-white/15"}`}>
          <div className="w-3.5 h-3.5 bg-white rounded-full shadow transition-transform"
            style={{ margin: "3px", transform: checked ? "translateX(16px)" : "translateX(0)" }} />
        </div>
      </div>
      <div>
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500">{description}</p>
      </div>
    </label>
  );
}
