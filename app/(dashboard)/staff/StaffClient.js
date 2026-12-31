"use client";

import { useState } from "react";
import { Plus, X, Mail, Shield, ShieldCheck, ShieldAlert, UserCheck, UserX, Clock, Copy, Check } from "lucide-react";
import { format, isPast } from "date-fns";

const ROLES = {
  owner:    { label: "Owner",    color: "bg-violet-100 text-violet-700", icon: ShieldAlert, desc: "Full access to all features" },
  manager:  { label: "Manager",  color: "bg-blue-100 text-blue-700",     icon: ShieldCheck, desc: "Manage products, staff, reports" },
  cashier:  { label: "Cashier",  color: "bg-emerald-100 text-emerald-700", icon: Shield,   desc: "POS terminal and sales only" },
};

function RoleBadge({ role }) {
  const r = ROLES[role] ?? ROLES.cashier;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${r.color}`}>
      <r.icon size={11} /> {r.label}
    </span>
  );
}

function Avatar({ name, size = "md" }) {
  const initials = (name ?? "?").split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase();
  const colors = ["from-violet-500 to-indigo-600", "from-sky-500 to-blue-600", "from-emerald-500 to-teal-600", "from-amber-500 to-orange-600", "from-pink-500 to-rose-600"];
  const colorIdx = initials.charCodeAt(0) % colors.length;
  const sz = size === "lg" ? "w-12 h-12 text-base" : "w-9 h-9 text-sm";
  return (
    <div className={`${sz} rounded-xl bg-gradient-to-br ${colors[colorIdx]} flex items-center justify-center text-white font-bold flex-shrink-0`}>
      {initials}
    </div>
  );
}

function InviteModal({ onClose, onInvited }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("cashier");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setError("");
    try {
      const res = await fetch("/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error); return; }
      onInvited(json.invite);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Invite Staff Member</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Email Address *</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="staff@example.com"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Role</label>
            <div className="space-y-2">
              {Object.entries(ROLES).filter(([k]) => k !== "owner").map(([key, cfg]) => (
                <label key={key} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors ${role === key ? "border-violet-400 bg-violet-50" : "border-gray-100 hover:border-gray-200"}`}>
                  <input type="radio" value={key} checked={role === key} onChange={() => setRole(key)} className="hidden" />
                  <cfg.icon size={18} className={role === key ? "text-violet-600" : "text-gray-400"} />
                  <div>
                    <p className={`text-sm font-semibold ${role === key ? "text-violet-700" : "text-gray-700"}`}>{cfg.label}</p>
                    <p className="text-xs text-gray-400">{cfg.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div className="bg-amber-50 rounded-xl px-3 py-2.5 text-xs text-amber-700">
            An invitation link will be generated. Share it with the staff member so they can register.
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 text-sm bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 px-4 py-2.5 text-sm bg-violet-600 text-white rounded-xl hover:bg-violet-700 disabled:opacity-50">
              {saving ? "Sending…" : "Send Invite"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditRoleModal({ member, onClose, onSaved }) {
  const [role, setRole] = useState(member.role ?? "cashier");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch(`/api/staff/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const json = await res.json();
    if (res.ok) onSaved({ ...member, role });
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-900">Change Role</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X size={16} /></button>
        </div>
        <div className="p-5 space-y-3">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <Avatar name={member.full_name ?? member.email} />
            <div>
              <p className="font-medium text-gray-900 text-sm">{member.full_name ?? "—"}</p>
              <p className="text-xs text-gray-400">{member.email}</p>
            </div>
          </div>
          <div className="space-y-2">
            {Object.entries(ROLES).map(([key, cfg]) => (
              <label key={key} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors ${role === key ? "border-violet-400 bg-violet-50" : "border-gray-100 hover:border-gray-200"}`}>
                <input type="radio" value={key} checked={role === key} onChange={() => setRole(key)} className="hidden" />
                <cfg.icon size={16} className={role === key ? "text-violet-600" : "text-gray-400"} />
                <div>
                  <p className={`text-sm font-semibold ${role === key ? "text-violet-700" : "text-gray-700"}`}>{cfg.label}</p>
                  <p className="text-xs text-gray-400">{cfg.desc}</p>
                </div>
              </label>
            ))}
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="flex-1 px-4 py-2.5 text-sm bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="flex-1 px-4 py-2.5 text-sm bg-violet-600 text-white rounded-xl hover:bg-violet-700 disabled:opacity-50">
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handle = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handle} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-gray-700">
      {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
    </button>
  );
}

export default function StaffClient({ staff: initialStaff, invites: initialInvites, currentUserId, currentUserRole }) {
  const [staff, setStaff] = useState(initialStaff);
  const [invites, setInvites] = useState(initialInvites);
  const [showInvite, setShowInvite] = useState(false);
  const [editMember, setEditMember] = useState(null);

  const canManage = ["owner", "manager"].includes(currentUserRole);

  const toggleActive = async (member) => {
    const res = await fetch(`/api/staff/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !member.is_active }),
    });
    const json = await res.json();
    if (res.ok) setStaff(prev => prev.map(s => s.id === member.id ? { ...s, is_active: !s.is_active } : s));
  };

  const deleteInvite = async (id) => {
    await fetch(`/api/staff/${id}`, { method: "DELETE" });
    setInvites(prev => prev.filter(i => i.id !== id));
  };

  const inviteLink = (token) => `${typeof window !== "undefined" ? window.location.origin : ""}/join?token=${token}`;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage team members and their access</p>
        </div>
        {canManage && (
          <button onClick={() => setShowInvite(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 text-white text-sm font-semibold rounded-xl hover:bg-violet-700 transition-colors shadow-sm">
            <Plus size={16} /> Invite Member
          </button>
        )}
      </div>

      {/* Role info cards */}
      <div className="grid grid-cols-3 gap-2">
        {Object.entries(ROLES).map(([key, cfg]) => {
          const count = staff.filter(s => s.role === key).length;
          return (
            <div key={key} className="bg-white rounded-2xl p-2 sm:p-4 shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center text-center sm:text-left gap-2">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${cfg.color}`}>
                <cfg.icon size={16} />
              </div>
              <div>
                <p className="text-xs text-gray-600">{cfg.label}s</p>
                <p className="text-xl font-bold text-gray-900">{count}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Staff */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">Team Members</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {staff.map(member => {
            const isSelf = member.id === currentUserId;
            return (
              <div key={member.id} className="px-3 sm:px-5 py-4 flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Avatar name={member.full_name ?? member.email} size="lg" />
                  <span className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${member.is_active ? "bg-emerald-500" : "bg-gray-300"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900 text-sm">{member.full_name ?? "—"}</p>
                    <RoleBadge role={member.role} />
                    {isSelf && <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">You</span>}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{member.email}</p>
                  {member.phone && <p className="text-xs text-gray-400">{member.phone}</p>}
                </div>
                <div className="flex items-center gap-2">
                  {!member.is_active && <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-lg">Disabled</span>}
                  {canManage && !isSelf && (
                    <>
                      <button onClick={() => setEditMember(member)}
                        className="p-1.5 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors text-xs font-medium">
                        <Shield size={15} />
                      </button>
                      <button onClick={() => toggleActive(member)}
                        className={`p-1.5 rounded-lg transition-colors ${member.is_active ? "text-gray-400 hover:text-red-500 hover:bg-red-50" : "text-gray-400 hover:text-emerald-600 hover:bg-emerald-50"}`}
                        title={member.is_active ? "Disable access" : "Enable access"}>
                        {member.is_active ? <UserX size={15} /> : <UserCheck size={15} />}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pending Invites */}
      {invites.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <Clock size={15} className="text-amber-500" />
            <h2 className="font-semibold text-gray-800">Pending Invites</h2>
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">{invites.length}</span>
          </div>
          <div className="divide-y divide-gray-50">
            {invites.map(inv => {
              const expired = isPast(new Date(inv.expires_at));
              const link = inviteLink(inv.token);
              return (
                <div key={inv.id} className={`px-3 sm:px-5 py-4 flex flex-wrap items-center gap-3 ${expired ? "opacity-60" : ""}`}>
                  <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <Mail size={16} className="text-amber-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{inv.email}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <RoleBadge role={inv.role} />
                      <span className={`text-xs ${expired ? "text-red-500" : "text-gray-400"}`}>
                        {expired ? "Expired" : `Expires ${format(new Date(inv.expires_at), "MMM d")}`}
                      </span>
                    </div>
                    {!expired && (
                      <div className="flex items-center gap-1 mt-1.5">
                        <span className="text-xs text-gray-400 font-mono truncate max-w-xs">{link}</span>
                        <CopyButton text={link} />
                      </div>
                    )}
                  </div>
                  {canManage && (
                    <button onClick={() => deleteInvite(inv.id)} className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <X size={15} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modals */}
      {showInvite && (
        <InviteModal
          onClose={() => setShowInvite(false)}
          onInvited={(inv) => { setInvites(prev => [inv, ...prev]); setShowInvite(false); }}
        />
      )}
      {editMember && (
        <EditRoleModal
          member={editMember}
          onClose={() => setEditMember(null)}
          onSaved={(updated) => { setStaff(prev => prev.map(s => s.id === updated.id ? updated : s)); setEditMember(null); }}
        />
      )}
    </div>
  );
}
