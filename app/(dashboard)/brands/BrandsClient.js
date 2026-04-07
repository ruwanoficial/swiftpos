"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Tag, Globe, X } from "lucide-react";

const EMPTY = { name: "", description: "", website_url: "" };

export default function BrandsClient({ brands: initial }) {
  const router = useRouter();
  const [brands, setBrands] = useState(initial);
  const [modal, setModal] = useState(null); // null | "add" | brand-object (edit)
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [isPending, startTransition] = useTransition();

  function openAdd() {
    setForm(EMPTY);
    setError(null);
    setModal("add");
  }

  function openEdit(brand) {
    setForm({ name: brand.name, description: brand.description ?? "", website_url: brand.website_url ?? "" });
    setError(null);
    setModal(brand);
  }

  function closeModal() {
    setModal(null);
    setError(null);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) { setError("Brand name is required"); return; }
    setSaving(true);
    setError(null);

    try {
      const isEdit = modal !== "add";
      const url = isEdit ? `/api/brands/${modal.id}` : "/api/brands";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name.trim(), description: form.description.trim(), website_url: form.website_url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save");

      closeModal();
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(brand) {
    if (!confirm(`Delete "${brand.name}"? Products using this brand will be unlinked.`)) return;
    setDeleting(brand.id);
    try {
      await fetch(`/api/brands/${brand.id}`, { method: "DELETE" });
      startTransition(() => router.refresh());
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1C1C1E] shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Brands</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{brands.length} brand{brands.length !== 1 ? "s" : ""} · Organise products by manufacturer or brand</p>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors">
            <Plus className="w-4 h-4" />
            Add Brand
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {brands.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-14 h-14 rounded-2xl bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center mb-4">
              <Tag className="w-7 h-7 text-violet-500" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">No brands yet</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-sm">
              Add brands to organise your products by manufacturer — Dilmah, Anchor, Maliban, etc.
            </p>
            <button onClick={openAdd}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 transition-colors">
              <Plus className="w-4 h-4" />
              Add your first brand
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {brands.map(brand => (
              <div key={brand.id}
                className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl p-5 flex flex-col gap-3 hover:shadow-sm transition-shadow">
                {/* Icon + name */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center shrink-0">
                    <span className="text-lg font-bold text-violet-600 dark:text-violet-400">
                      {brand.name[0].toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">{brand.name}</h3>
                    {brand.website_url && (
                      <a href={brand.website_url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-violet-600 dark:text-violet-400 hover:underline mt-0.5 truncate">
                        <Globe className="w-3 h-3 shrink-0" />
                        {brand.website_url.replace(/^https?:\/\//, "")}
                      </a>
                    )}
                  </div>
                </div>

                {brand.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{brand.description}</p>
                )}

                {/* Actions */}
                <div className="flex gap-2 mt-auto pt-1">
                  <button onClick={() => openEdit(brand)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold border border-gray-200 dark:border-white/10 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                  <button onClick={() => handleDelete(brand)} disabled={deleting === brand.id}
                    className="flex items-center justify-center w-8 h-8 border border-gray-200 dark:border-white/10 rounded-lg text-gray-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors disabled:opacity-40">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={closeModal} />
          <div className="relative bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10">
              <h2 className="font-bold text-gray-900 dark:text-white">
                {modal === "add" ? "Add Brand" : `Edit "${modal.name}"`}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Brand Name *</label>
                <input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Dilmah, Anchor, Maliban"
                  autoFocus
                  className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Website URL <span className="text-gray-400">(optional)</span></label>
                <input
                  value={form.website_url}
                  onChange={e => setForm(f => ({ ...f, website_url: e.target.value }))}
                  placeholder="https://dilmah.com"
                  type="url"
                  className="w-full h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description <span className="text-gray-400">(optional)</span></label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Short note about this brand..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white resize-none"
                />
              </div>

              {error && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-500/10 px-3 py-2 rounded-xl">{error}</p>}

              <div className="flex gap-2 pt-1">
                <button type="button" onClick={closeModal}
                  className="flex-1 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl text-sm font-bold hover:bg-gray-700 dark:hover:bg-gray-100 disabled:opacity-40 transition-colors">
                  {saving ? "Saving…" : modal === "add" ? "Add Brand" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
