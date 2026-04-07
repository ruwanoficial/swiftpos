"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Phone, Mail, User, Truck } from "lucide-react";

const EMPTY = { name: "", contact_person: "", phone: "", email: "", address: "", notes: "" };

export default function SuppliersClient({ suppliers, shopId }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [modal, setModal] = useState(null); // null | "add" | {id, ...}
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(null);

  function openAdd() { setForm(EMPTY); setError(null); setModal("add"); }
  function openEdit(s) { setForm({ name: s.name, contact_person: s.contact_person ?? "", phone: s.phone ?? "", email: s.email ?? "", address: s.address ?? "", notes: s.notes ?? "" }); setError(null); setModal(s); }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) { setError("Supplier name is required"); return; }
    setSaving(true); setError(null);

    try {
      if (modal === "add") {
        const res = await fetch("/api/suppliers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, shopId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to save");
      } else {
        const res = await fetch(`/api/suppliers/${modal.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to save");
      }
      setModal(null);
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this supplier? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await fetch(`/api/suppliers/${id}`, { method: "DELETE" });
      startTransition(() => router.refresh());
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Suppliers</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Manage your product suppliers and vendors</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors">
          <Plus className="w-4 h-4" />
          Add Supplier
        </button>
      </div>

      {/* List */}
      {suppliers.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl">
          <Truck className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">No suppliers yet</p>
          <p className="text-gray-400 dark:text-gray-500 text-xs mt-1 mb-4">Add your product suppliers to track purchases</p>
          <button onClick={openAdd}
            className="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors">
            Add first supplier
          </button>
        </div>
      ) : (
        <div className="grid gap-3">
          {suppliers.map(s => (
            <div key={s.id}
              className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl p-5 flex items-start justify-between gap-4 hover:border-gray-300 dark:hover:border-white/20 transition-colors">
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white">{s.name}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
                    {s.contact_person && (
                      <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                        <User className="w-3 h-3" />{s.contact_person}
                      </span>
                    )}
                    {s.phone && (
                      <a href={`tel:${s.phone}`} className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                        <Phone className="w-3 h-3" />{s.phone}
                      </a>
                    )}
                    {s.email && (
                      <a href={`mailto:${s.email}`} className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                        <Mail className="w-3 h-3" />{s.email}
                      </a>
                    )}
                  </div>
                  {s.address && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{s.address}</p>}
                  {s.notes && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 italic">{s.notes}</p>}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => openEdit(s)}
                  className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(s.id)} disabled={deleting === s.id}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModal(null)} />
          <div className="relative bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10">
              <h2 className="font-bold text-gray-900 dark:text-white">{modal === "add" ? "Add Supplier" : "Edit Supplier"}</h2>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {[
                { key: "name",           label: "Supplier name *",   placeholder: "e.g. ABC Distributors" },
                { key: "contact_person", label: "Contact person",    placeholder: "e.g. Mr. Perera" },
                { key: "phone",          label: "Phone",             placeholder: "+94 77 123 4567" },
                { key: "email",          label: "Email",             placeholder: "supplier@example.com", type: "email" },
                { key: "address",        label: "Address",           placeholder: "No. 12, Main Street, Colombo" },
                { key: "notes",          label: "Notes",             placeholder: "Payment terms, lead time, etc." },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{f.label}</label>
                  <input
                    type={f.type ?? "text"}
                    value={form[f.key]}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    autoFocus={f.key === "name"}
                    className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white"
                  />
                </div>
              ))}

              {error && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-500/10 px-3 py-2 rounded-xl">{error}</p>}

              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setModal(null)}
                  className="flex-1 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl text-sm font-bold disabled:opacity-40 transition-colors">
                  {saving ? "Saving…" : (modal === "add" ? "Add Supplier" : "Save Changes")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
