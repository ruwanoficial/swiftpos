"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle, Clock, Loader2, RefreshCw, CalendarDays, Plus } from "lucide-react";
import { format, addDays } from "date-fns";

export default function ShopAdminActions({ shop, subscription }) {
  const router = useRouter();
  const [loading, setLoading] = useState(null);
  const [msg, setMsg] = useState(null);
  const dialog = useRef(null);
  const [confirmation, setConfirmation] = useState("");

  // Trial extension
  const [extendDays, setExtendDays] = useState("7");

  // Manual period override
  const [periodEnd, setPeriodEnd] = useState(
    subscription?.current_period_end
      ? format(new Date(subscription.current_period_end), "yyyy-MM-dd")
      : format(addDays(new Date(), 30), "yyyy-MM-dd")
  );

  async function call(action, extra = {}) {
    setLoading(action);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/shop-actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, shopId: shop.id, ...extra }),
      });
      const data = await res.json();
      setMsg({ ok: res.ok, text: data.message ?? (res.ok ? "Done" : data.error) });
      if (res.ok && action === "delete_shop") {
        window.location.replace("/admin/shops");
      } else if (res.ok) router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setLoading(null);
    }
  }

  const isActive   = subscription?.status === "active";
  const isTrial    = subscription?.plan === "trial";
  const trialEnds  = subscription?.trial_ends_at ? new Date(subscription.trial_ends_at) : null;
  const trialExpired = trialEnds && trialEnds < new Date();

  const trialEndsDisplay = trialEnds
    ? format(trialEnds, "MMM d, yyyy")
    : "—";

  const periodEndDisplay = subscription?.current_period_end
    ? format(new Date(subscription.current_period_end), "MMM d, yyyy")
    : "—";

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto sticky top-8 flex flex-col gap-0">

      {/* ── Trial management ── */}
      <div className="px-5 py-4 border-b border-slate-200">
        <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-3">Trial</p>

        <div className="text-xs text-slate-600 mb-3 space-y-1">
          <div className="flex justify-between">
            <span>Current ends</span>
            <span className={`font-semibold ${trialExpired ? "text-rose-700" : "text-slate-900"}`}>
              {trialEndsDisplay} {trialExpired ? "(expired)" : ""}
            </span>
          </div>
        </div>

        <div className="flex gap-2 mb-2">
          <div className="flex items-center gap-1.5 flex-1">
            <span className="text-[10px] text-slate-600 whitespace-nowrap">Add days:</span>
            <input
              type="number"
              min="1"
              max="365"
              value={extendDays}
              onChange={e => setExtendDays(e.target.value)}
              className="w-16 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-900 text-center focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => call("extend_trial", { days: parseInt(extendDays) || 7 })}
            disabled={!!loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 border border-amber-500/20 transition-colors disabled:opacity-40"
          >
            {loading === "extend_trial" ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
            Extend
          </button>
        </div>

        <p className="text-[10px] text-slate-600">
          Will set trial end to: {format(
            addDays(
              trialEnds && !trialExpired ? trialEnds : new Date(),
              parseInt(extendDays) || 7
            ),
            "MMM d, yyyy"
          )}
        </p>
      </div>

      {/* ── Billing period override ── */}
      <div className="px-5 py-4 border-b border-slate-200">
        <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-3">Billing Period</p>

        <div className="text-xs text-slate-600 mb-3">
          <div className="flex justify-between">
            <span>Current end</span>
            <span className="font-semibold text-slate-900">{periodEndDisplay}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <input
            type="date"
            value={periodEnd}
            onChange={e => setPeriodEnd(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={() => call("set_period_end", { periodEnd })}
            disabled={!!loading || !periodEnd}
            className="flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-lg text-xs font-semibold bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 border border-blue-500/20 transition-colors disabled:opacity-40"
          >
            {loading === "set_period_end"
              ? <Loader2 className="w-3 h-3 animate-spin" />
              : <CalendarDays className="w-3 h-3" />}
            Set Period End (Grace / Manual)
          </button>
        </div>

        <p className="text-[10px] text-slate-600 mt-1.5">
          Use this to give grace time for late payments or manual renewals.
        </p>
      </div>

      {/* ── Plan upgrades ── */}
      <div className="px-5 py-4 border-b border-slate-200">
        <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Set Plan</p>
        <div className="flex flex-col gap-1.5">
          {["starter", "pro", "enterprise"].map(plan => (
            <button
              key={plan}
              onClick={() => call(`set_plan_${plan}`, { plan })}
              disabled={!!loading}
              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-40 ${
                subscription?.plan === plan && isActive
                  ? "bg-blue-500/20 text-blue-700 border-blue-500/40"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-50 border-slate-200"
              }`}
            >
              <span className="capitalize">{plan}</span>
              {loading === `set_plan_${plan}` && <Loader2 className="w-3 h-3 animate-spin" />}
              {subscription?.plan === plan && isActive && <span className="text-[9px] text-blue-700">active</span>}
            </button>
          ))}
        </div>
      </div>

      {/* ── Shop enable/disable ── */}
      <div className="px-5 py-4 border-b border-slate-200">
        <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Account</p>
        <div className="flex flex-col gap-1.5">
          {isActive ? (
            <ActionButton icon={XCircle} label="Disable Account" color="rose"
              loading={loading === "disable"} onClick={() => call("disable")} />
          ) : (
            <ActionButton icon={CheckCircle} label="Enable Account" color="green"
              loading={loading === "enable"} onClick={() => call("enable")} />
          )}
          <ActionButton
            icon={RefreshCw}
            label={shop.storefront_enabled ? "Disable Storefront" : "Enable Storefront"}
            loading={loading === "toggle_storefront"}
            onClick={() => call("toggle_storefront")}
          />
        </div>
      </div>

      {/* ── Feedback ── */}
      {msg && (
        <div className={`mx-4 my-3 px-3 py-2.5 rounded-xl text-xs font-medium ${
          msg.ok
            ? "bg-green-500/10 text-green-700 border border-green-500/20"
            : "bg-rose-500/10 text-rose-700 border border-rose-500/20"
        }`}>
          {msg.text}
        </div>
      )}

      {/* ── Shop info ── */}
      <div className="px-5 pb-4 pt-3 space-y-1.5">
        <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Shop Info</p>
        <InfoRow label="ID"       value={shop.id.slice(0, 8) + "…"} />
        <InfoRow label="Currency" value={shop.currency ?? "LKR"} />
        <InfoRow label="Country"  value={shop.country ?? "Sri Lanka"} />
        <InfoRow label="Phone"    value={shop.phone ?? "—"} />
      </div>
      <div className="border-t border-rose-500/20 px-5 py-4">
        <button type="button" disabled={!!loading} onClick={() => {
          setConfirmation("");
          setMsg(null);
          dialog.current.showModal();
        }} className="w-full rounded-lg border border-rose-500/30 bg-rose-500/10 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-500/20 disabled:opacity-40">
          Delete shop
        </button>
        <dialog ref={dialog} aria-labelledby="delete-title" aria-describedby="delete-warning"
          onCancel={e => { if (loading) e.preventDefault(); }}
          className="m-auto w-[min(92vw,440px)] rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 backdrop:bg-black/75">
          <h2 id="delete-title" className="break-words text-lg font-bold">Delete {shop.name}?</h2>
          <p id="delete-warning" className="my-4 text-sm leading-relaxed text-slate-600">
            This permanently removes the storefront, inventory, sales, orders and subscription records.
            Owner and staff logins will also be deleted. The platform administrator and buyers with orders at other shops keep their logins. This cannot be undone.
          </p>
          <label className="block text-sm">
            Type <strong className="break-all text-rose-700">{shop.slug}</strong> to confirm
            <input value={confirmation} onChange={e => setConfirmation(e.target.value)}
              disabled={!!loading} autoComplete="off" autoCapitalize="none" spellCheck={false}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 focus:border-rose-400" />
          </label>
          {msg && !msg.ok && <p role="alert" className="mt-3 text-sm text-rose-700">{msg.text}</p>}
          <div className="mt-6 flex flex-wrap justify-end gap-3 text-sm font-semibold">
            <button type="button" disabled={!!loading} onClick={() => dialog.current.close()}
              className="rounded-lg bg-slate-50 px-4 py-2">Cancel</button>
            <button type="button" disabled={!!loading || !confirmation || confirmation !== shop.slug}
              onClick={() => call("delete_shop", { confirmation })}
              className="rounded-lg bg-rose-600 px-4 py-2 disabled:opacity-40">
              {loading ? "Deleting…" : "Permanently delete"}
            </button>
          </div>
        </dialog>
      </div>
    </div>
  );
}

function ActionButton({ icon: Icon, label, color = "default", loading, onClick }) {
  const styles = {
    default: "bg-slate-50 text-slate-600 hover:bg-slate-50 border-slate-200",
    amber:   "bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 border-amber-500/20",
    green:   "bg-green-500/10 text-green-700 hover:bg-green-500/20 border-green-500/20",
    rose:    "bg-rose-500/10 text-rose-700 hover:bg-rose-500/20 border-rose-500/20",
  };
  return (
    <button onClick={onClick} disabled={!!loading}
      className={`flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-40 ${styles[color]}`}>
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : Icon ? <Icon className="w-3.5 h-3.5" /> : null}
      {label}
    </button>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-slate-600">{label}</span>
      <span className="text-xs text-slate-600 font-mono">{value}</span>
    </div>
  );
}
