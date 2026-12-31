"use client";
import { Medal as UiMedal } from "lucide-react";


import { useState, useMemo } from "react";
import {
  Plus, Search, X, Star, TrendingUp, Users, Crown,
  Phone, Mail, MapPin, ShoppingBag, Gift, Edit3, Trash2,
  FileText, Receipt, ChevronRight,
} from "lucide-react";
import { format } from "date-fns";
import { createClient } from "@/lib/supabase/client";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmtAmt = (n) => `Rs. ${Number(n ?? 0).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const TIERS = {
  bronze: { label: "Bronze", color: "bg-amber-100 text-amber-700",    dot: "#B45309", icon: <UiMedal aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> },
  silver: { label: "Silver", color: "bg-gray-100 text-gray-600",      dot: "#9CA3AF", icon: <UiMedal aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> },
  gold:   { label: "Gold",   color: "bg-yellow-100 text-yellow-700",  dot: "#D97706", icon: <UiMedal aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> },
};

function TierBadge({ tier }) {
  const t = TIERS[tier] ?? TIERS.bronze;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${t.color}`}>
      {t.icon} {t.label}
    </span>
  );
}

function Avatar({ name, size = "md" }) {
  const initials = (name ?? "?").split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase();
  const colors = ["from-violet-500 to-indigo-600", "from-sky-500 to-blue-600", "from-emerald-500 to-teal-600", "from-amber-500 to-orange-600", "from-pink-500 to-rose-600"];
  const colorIdx = initials.charCodeAt(0) % colors.length;
  const sz = size === "lg" ? "w-12 h-12 text-base" : size === "xl" ? "w-16 h-16 text-xl" : "w-9 h-9 text-sm";
  return (
    <div className={`${sz} rounded-2xl bg-gradient-to-br ${colors[colorIdx]} flex items-center justify-center text-white font-bold flex-shrink-0`}>
      {initials}
    </div>
  );
}

// ─── Add / Edit Modal ──────────────────────────────────────────────────────────

function CustomerModal({ customer, shopId, onClose, onSaved }) {
  const isEdit = !!customer;
  const [form, setForm] = useState({
    name: customer?.name ?? "",
    email: customer?.email ?? "",
    phone: customer?.phone ?? "",
    address: customer?.address ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) { setError("Name is required"); return; }
    setSaving(true); setError("");
    const supabase = createClient();
    const {address,...fields}=form;
    const payload={...fields,address_line1:address};
    if (isEdit) {
      const { data, error } = await supabase.from("customers").update(payload).eq("shop_id",shopId).eq("id", customer.id).select().single();
      if (error) { setError(error.message); setSaving(false); return; }
      onSaved({...data,address:data.address_line1});
    } else {
      const { data, error } = await supabase.from("customers").insert({ ...payload, shop_id: shopId }).select().single();
      if (error) { setError(error.message); setSaving(false); return; }
      onSaved({...data,address:data.address_line1});
    }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">{isEdit ? "Edit Customer" : "New Customer"}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          {error && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
            <input value={form.name} onChange={e => set("name", e.target.value)} required placeholder="Customer name"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
              <input value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="+94 77 000 0000" type="tel"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
              <input value={form.email} onChange={e => set("email", e.target.value)} placeholder="email@example.com" type="email"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Address</label>
            <textarea value={form.address} onChange={e => set("address", e.target.value)} rows={2} placeholder="Street, city"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none" />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 text-sm bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 px-4 py-2.5 text-sm bg-violet-600 text-white rounded-xl hover:bg-violet-700 disabled:opacity-50">
              {saving ? "Saving…" : (isEdit ? "Save Changes" : "Add Customer")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Customer Detail Panel ─────────────────────────────────────────────────────

function CustomerPanel({ customer, loyaltyProgram, onClose, onEdit, onDelete }) {
  const [orders, setOrders] = useState(null);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const loadOrders = async () => {
    if (orders !== null) return;
    setLoadingOrders(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("orders")
      .select("id, order_number, total, status, payment_method, completed_at")
      .eq("customer_id", customer.id)
      .order("completed_at", { ascending: false })
      .limit(20);
    setOrders(data ?? []);
    setLoadingOrders(false);
  };

  // Load orders on mount
  useState(() => { loadOrders(); });

  const tierConfig = TIERS[customer.loyalty_tier] ?? TIERS.bronze;
  const ptsPer = loyaltyProgram?.rupees_per_point ?? 100;
  const ptsValue = (customer.points_balance ?? 0) / (loyaltyProgram?.points_per_rupee ?? 1);

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-start justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center gap-4">
            <Avatar name={customer.name} size="xl" />
            <div>
              <h2 className="font-bold text-gray-900 text-lg">{customer.name}</h2>
              <TierBadge tier={customer.loyalty_tier ?? "bronze"} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onEdit} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-violet-600 transition-colors"><Edit3 size={16} /></button>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Contact info */}
          <div className="space-y-2">
            {customer.phone && (
              <a href={`tel:${customer.phone}`} className="flex items-center gap-3 text-sm text-gray-600 hover:text-violet-600 transition-colors">
                <Phone size={15} className="text-gray-400" /> {customer.phone}
              </a>
            )}
            {customer.email && (
              <a href={`mailto:${customer.email}`} className="flex items-center gap-3 text-sm text-gray-600 hover:text-violet-600 transition-colors">
                <Mail size={15} className="text-gray-400" /> {customer.email}
              </a>
            )}
            {customer.address && (
              <p className="flex items-start gap-3 text-sm text-gray-600">
                <MapPin size={15} className="text-gray-400 mt-0.5 flex-shrink-0" /> {customer.address}
              </p>
            )}
            <p className="text-xs text-gray-400 pt-1">Customer since {format(new Date(customer.created_at), "MMM yyyy")}</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Total Orders", value: customer.total_orders ?? 0, icon: ShoppingBag, color: "text-violet-600", bg: "bg-violet-50" },
              { label: "Total Spent", value: fmtAmt(customer.total_spent ?? 0), icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50" },
              { label: "Points", value: (customer.points_balance ?? 0).toLocaleString(), icon: Gift, color: "text-amber-600", bg: "bg-amber-50" },
            ].map(s => (
              <div key={s.label} className={`${s.bg} rounded-2xl p-3 text-center`}>
                <s.icon size={16} className={`${s.color} mx-auto mb-1`} />
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className={`text-sm font-bold mt-0.5 ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          {/* Loyalty card */}
          {loyaltyProgram?.is_active && (
            <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(135deg,${tierConfig.dot},#193fb9)` }}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs opacity-75">Loyalty Points</p>
                  <p className="text-3xl font-black">{(customer.points_balance ?? 0).toLocaleString()}</p>
                  <p className="text-xs opacity-75 mt-0.5">≈ {fmtAmt(ptsValue)} redeemable</p>
                </div>
                <div className="text-right">
                  <p className="text-xs opacity-75">Lifetime</p>
                  <p className="text-lg font-bold">{(customer.lifetime_points ?? 0).toLocaleString()}</p>
                  <p className="text-xs opacity-75">{tierConfig.icon} {tierConfig.label}</p>
                </div>
              </div>
            </div>
          )}

          {/* Quick actions */}
          <div className="grid grid-cols-2 gap-2">
            <a href={`/quotations?customer=${customer.id}`}
              className="flex items-center gap-2 px-3 py-2.5 bg-violet-50 text-violet-700 rounded-xl text-xs font-semibold hover:bg-violet-100 transition-colors">
              <FileText size={14} /> New Quotation
            </a>
            <a href={`/invoices?customer=${customer.id}`}
              className="flex items-center gap-2 px-3 py-2.5 bg-sky-50 text-sky-700 rounded-xl text-xs font-semibold hover:bg-sky-100 transition-colors">
              <Receipt size={14} /> New Invoice
            </a>
          </div>

          {/* Order history */}
          <div>
            <h3 className="font-semibold text-gray-800 text-sm mb-3">Recent Orders</h3>
            {loadingOrders ? (
              <div className="text-center py-6 text-gray-400 text-sm">Loading…</div>
            ) : orders?.length === 0 ? (
              <div className="text-center py-6 text-gray-400 text-sm bg-gray-50 rounded-2xl">No orders yet</div>
            ) : (
              <div className="space-y-2">
                {orders?.map(o => (
                  <div key={o.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-mono font-semibold text-violet-700">{o.order_number}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {o.completed_at ? format(new Date(o.completed_at), "MMM d, yyyy") : "—"}
                        {o.payment_method ? ` · ${o.payment_method}` : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">{fmtAmt(o.total)}</p>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${o.status === "completed" ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                        {o.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Danger zone */}
          <div className="pt-2 border-t border-gray-100">
            <button onClick={onDelete} className="flex items-center gap-2 text-xs text-red-400 hover:text-red-600 transition-colors">
              <Trash2 size={13} /> Delete customer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main ──────────────────────────────────────────────────────────────────────

export default function CustomersClient({ customers: initial, shopId, loyaltyProgram }) {
  const [customers, setCustomers] = useState(initial);
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);

  const stats = useMemo(() => ({
    total: customers.length,
    gold: customers.filter(c => c.loyalty_tier === "gold").length,
    silver: customers.filter(c => c.loyalty_tier === "silver").length,
    totalSpent: customers.reduce((s, c) => s + Number(c.total_spent ?? 0), 0),
  }), [customers]);

  const filtered = useMemo(() => customers.filter(c => {
    const matchTier = tierFilter === "all" || c.loyalty_tier === tierFilter;
    const q = search.toLowerCase();
    const matchSearch = !q || c.name?.toLowerCase().includes(q) || c.phone?.includes(q) || c.email?.toLowerCase().includes(q);
    return matchTier && matchSearch;
  }), [customers, search, tierFilter]);

  const handleSaved = (saved, isNew) => {
    if (isNew || !customers.find(c => c.id === saved.id)) {
      setCustomers(prev => [saved, ...prev]);
    } else {
      setCustomers(prev => prev.map(c => c.id === saved.id ? { ...c, ...saved } : c));
      if (selected?.id === saved.id) setSelected(prev => ({ ...prev, ...saved }));
    }
    setShowAdd(false);
    setEditing(null);
  };

  const handleDelete = async () => {
    if (!selected || !confirm(`Delete ${selected.name}? This cannot be undone.`)) return;
    const supabase = createClient();
    await supabase.from("customers").delete().eq("id", selected.id);
    setCustomers(prev => prev.filter(c => c.id !== selected.id));
    setSelected(null);
  };

  const exportCSV = () => {
    const rows = [
      ["Name", "Phone", "Email", "Address", "Tier", "Points", "Lifetime Points", "Total Orders", "Total Spent", "Joined"],
      ...customers.map(c => [c.name, c.phone ?? "", c.email ?? "", c.address ?? "", c.loyalty_tier ?? "bronze", c.points_balance ?? 0, c.lifetime_points ?? 0, c.total_orders ?? 0, c.total_spent ?? 0, c.created_at?.substring(0, 10) ?? ""]),
    ];
    const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "customers.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
            <p className="text-sm text-gray-500 mt-0.5">CRM & loyalty management</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={exportCSV} className="px-3 py-2 text-sm bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Export CSV</button>
            <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-semibold rounded-xl hover:bg-violet-700 transition-colors shadow-sm">
              <Plus size={16} /> Add Customer
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Customers", value: stats.total, icon: Users, color: "text-violet-600", bg: "bg-violet-50" },
            { label: "Gold Members", value: stats.gold, icon: Crown, color: "text-yellow-600", bg: "bg-yellow-50" },
            { label: "Silver Members", value: stats.silver, icon: Star, color: "text-gray-600", bg: "bg-gray-100" },
            { label: "Total Spent", value: fmtAmt(stats.totalSpent), icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col sm:flex-row sm:items-center gap-3 break-words">
              <div className={`${s.bg} w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0`}>
                <s.icon size={18} className={s.color} />
              </div>
              <div>
                <p className="text-xs text-gray-400">{s.label}</p>
                <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="relative w-full sm:flex-1 sm:min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, phone, email…"
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
          </div>
          {["all", "gold", "silver", "bronze"].map(t => (
            <button key={t} onClick={() => setTierFilter(t)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl transition-colors capitalize ${tierFilter === t ? "bg-violet-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
              {t === "all" ? "All Tiers" : <>{TIERS[t]?.icon} {TIERS[t]?.label}</>}
            </button>
          ))}
        </div>

        {/* Customer table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-16 text-center">
              <Users size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No customers found</p>
              <button onClick={() => setShowAdd(true)} className="mt-3 text-sm text-violet-600 hover:underline">Add your first customer</button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Customer</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Contact</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Tier</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Orders</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Total Spent</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Points</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(c => (
                  <tr key={c.id} className="hover:bg-violet-50/30 cursor-pointer transition-colors" onClick={() => setSelected(c)}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={c.name} />
                        <div>
                          <p className="font-semibold text-gray-900">{c.name}</p>
                          <p className="text-xs text-gray-400">Since {format(new Date(c.created_at), "MMM yyyy")}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">
                      {c.phone && <p className="text-xs">{c.phone}</p>}
                      {c.email && <p className="text-xs text-gray-400">{c.email}</p>}
                    </td>
                    <td className="px-5 py-3.5"><TierBadge tier={c.loyalty_tier ?? "bronze"} /></td>
                    <td className="px-5 py-3.5 text-right text-gray-700 font-medium">{c.total_orders ?? 0}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-gray-900">{fmtAmt(c.total_spent ?? 0)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="text-amber-600 font-semibold">{(c.points_balance ?? 0).toLocaleString()}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right" onClick={e => e.stopPropagation()}>
                      <button onClick={() => setSelected(c)} className="p-1.5 text-gray-300 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors">
                        <ChevronRight size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modals */}
      {showAdd && (
        <CustomerModal shopId={shopId} onClose={() => setShowAdd(false)}
          onSaved={data => handleSaved(data, true)} />
      )}
      {editing && (
        <CustomerModal customer={editing} shopId={shopId} onClose={() => setEditing(null)}
          onSaved={data => handleSaved(data, false)} />
      )}
      {selected && !editing && (
        <CustomerPanel
          customer={selected}
          loyaltyProgram={loyaltyProgram}
          onClose={() => setSelected(null)}
          onEdit={() => { setEditing(selected); setSelected(null); }}
          onDelete={handleDelete}
        />
      )}
    </>
  );
}
