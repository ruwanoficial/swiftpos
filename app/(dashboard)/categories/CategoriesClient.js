"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import DepartmentIcon from "@/components/DepartmentIcon";
import slugify from "slugify";
import { nanoid } from "nanoid";

export default function CategoriesClient({ initialCategories, shopId }) {
  const [categories, setCategories] = useState(initialCategories);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null); // null = add mode, object = edit mode
  const [form, setForm] = useState({ name: "", description: "", show_on_storefront: true });
  const [saving, setSaving] = useState(false);

  function openAdd() {
    setEditing(null);
    setForm({ name: "", description: "", show_on_storefront: true });
    setShowModal(true);
  }

  function openEdit(cat) {
    setEditing(cat);
    setForm({ image_url:cat.image_url, name: cat.name, description: cat.description ?? "", show_on_storefront: cat.show_on_storefront });
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.name.trim()) return;
    setSaving(true);
    const supabase = createClient();

    if (editing) {
      const { data,error } = await supabase
        .from("categories")
        .update({ image_url:form.image_url||null, name: form.name.trim(), description: form.description || null, show_on_storefront: form.show_on_storefront })
        .eq("id", editing.id).eq("shop_id",shopId)
        .select()
        .single();
      if(error){setSaving(false);alert(error.message);return;}
      setCategories((prev) => prev.map((c) => (c.id === editing.id ? data : c)));
    } else {
      const slug = `${slugify(form.name, { lower: true, strict: true })}-${nanoid(4)}`;
      const { data,error } = await supabase
        .from("categories")
        .insert({ shop_id: shopId, image_url:form.image_url||null, name: form.name.trim(), slug, description: form.description || null, show_on_storefront: form.show_on_storefront })
        .select()
        .single();
      if(error){setSaving(false);alert(error.message);return;}
      if (data) setCategories((prev) => [...prev, data]);
    }

    setSaving(false);
    setShowModal(false);
  }

  async function handleToggle(cat) {
    const supabase = createClient();
    const {error}=await supabase.from("categories").update({ is_active: !cat.is_active }).eq("id", cat.id).eq("shop_id",shopId).select("id").single();
    if(error){alert(error.message);return;}
    setCategories((prev) => prev.map((c) => (c.id === cat.id ? { ...c, is_active: !c.is_active } : c)));
  }

  async function handleDelete(cat) {
    if (!confirm(`Delete "${cat.name}"? Products in it will be uncategorized.`)) return;
    const supabase = createClient();
    const {error}=await supabase.from("categories").delete().eq("id", cat.id).eq("shop_id",shopId).select("id").single();
    if(error){alert(error.message);return;}
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
  }

  return (
    <div className="p-6 max-w-6xl mx-auto flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Categories</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Organize your products for the POS and Storefront.</p>
        </div>
        <button
          onClick={openAdd}
          className="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-medium rounded-lg hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors text-sm"
        >
          Add Category
        </button>
      </div>

      <div className="bg-white dark:bg-[#121212] border border-gray-200 dark:border-white/10 rounded-xl shadow-sm flex flex-col flex-1 overflow-hidden">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 dark:text-gray-400 uppercase bg-gray-50 dark:bg-white/5 border-b border-gray-200 dark:border-white/10">
              <tr>
                <th className="px-6 py-4 font-semibold">Name</th>
                <th className="px-6 py-4 font-semibold">Description</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Storefront</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {!categories.length ? (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center text-gray-400">
                    No categories yet. Add one to organize your catalog.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{cat.image_url&&<img alt="" src={cat.image_url} className="inline-block size-9 rounded-full object-cover mr-2"/>}{cat.name}</td>
                    <td className="px-6 py-4 truncate max-w-[200px]">{cat.description || "—"}</td>
                    <td className="px-6 py-4">
                      {cat.is_active
                        ? <span className="text-green-600 font-medium bg-green-50 dark:bg-green-500/10 px-2 py-1 rounded-md text-xs">Active</span>
                        : <span className="text-red-500 font-medium bg-red-50 dark:bg-red-500/10 px-2 py-1 rounded-md text-xs">Inactive</span>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={cat.show_on_storefront ? "text-gray-700 dark:text-gray-300" : "text-gray-400"}>
                        {cat.show_on_storefront ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button onClick={() => openEdit(cat)} className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium transition-colors">Edit</button>
                        <button onClick={() => handleToggle(cat)} className="text-gray-500 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors">
                          {cat.is_active ? "Deactivate" : "Activate"}
                        </button>
                        <button onClick={() => handleDelete(cat)} className="text-red-500 hover:text-red-700 transition-colors">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowModal(false)} />
          <div className="relative bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-xl w-full max-w-md max-h-[92dvh] overflow-y-auto p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5">
              {editing ? "Edit category" : "Add category"}
            </h2>

            <div className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Beverages"
                  autoFocus
                  onKeyDown={(e) => e.key === "Enter" && handleSave()}
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white/30"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Description <span className="text-gray-400 font-normal">(optional)</span></label>
                <input
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Short description..."
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white/30"
                />
              </div>
              <DepartmentIcon name={form.name} value={form.image_url} onChange={image_url=>setForm(f=>({...f,image_url}))}/>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.show_on_storefront}
                  onChange={(e) => setForm((f) => ({ ...f, show_on_storefront: e.target.checked }))}
                  className="w-4 h-4 rounded border-gray-300 accent-gray-900"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Show on storefront</span>
              </label>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2 rounded-lg border border-gray-300 dark:border-white/10 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.name.trim()}
                className="flex-1 py-2 rounded-lg bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-medium hover:bg-gray-700 dark:hover:bg-gray-100 disabled:opacity-50 transition-colors"
              >
                {saving ? "Saving..." : editing ? "Save changes" : "Add category"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
