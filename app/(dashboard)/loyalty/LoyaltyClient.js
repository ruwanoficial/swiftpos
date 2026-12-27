"use client";
import { Medal as UiMedal } from "lucide-react";


import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Star, Users, TrendingUp, Settings, ToggleLeft, ToggleRight, Save } from "lucide-react";

const TIER_STYLES = {
  bronze: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-400",
  silver: "bg-gray-200 text-gray-700 dark:bg-gray-500/30 dark:text-gray-300",
  gold:   "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-400",
};

const TXN_COLORS = {
  earned:     "text-green-600 dark:text-green-400",
  redeemed:   "text-red-500 dark:text-red-400",
  expired:    "text-gray-400",
  adjustment: "text-blue-500 dark:text-blue-400",
};

export default function LoyaltyClient({ program: initial, topCustomers, recentTxns }) {
  const router = useRouter();
  const [tab, setTab] = useState("settings");
  const [form, setForm] = useState({
    is_active: initial?.is_active ?? true,
    rupees_per_point: String(initial?.rupees_per_point ?? 100),
    points_per_rupee: String(initial?.points_per_rupee ?? 10),
    tier_silver_threshold: String(initial?.tier_silver_threshold ?? 500),
    tier_gold_threshold: String(initial?.tier_gold_threshold ?? 2000),
    points_expiry_days: initial?.points_expiry_days ? String(initial.points_expiry_days) : "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const totalPoints = topCustomers.reduce((s, c) => s + (c.points_balance ?? 0), 0);
  const loyaltyMembers = topCustomers.length;

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          is_active: form.is_active,
          rupees_per_point: parseInt(form.rupees_per_point) || 100,
          points_per_rupee: parseInt(form.points_per_rupee) || 10,
          tier_silver_threshold: parseInt(form.tier_silver_threshold) || 500,
          tier_gold_threshold: parseInt(form.tier_gold_threshold) || 2000,
          points_expiry_days: form.points_expiry_days ? parseInt(form.points_expiry_days) : null,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      startTransition(() => router.refresh());
    } finally {
      setSaving(false);
    }
  }

  const f = form;
  const earnRate = parseInt(f.rupees_per_point) || 100;
  const redeemRate = parseInt(f.points_per_rupee) || 10;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1C1C1E] shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Loyalty Program</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Reward customers with points — they earn on every purchase and redeem at checkout
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
              f.is_active ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400" : "bg-gray-100 text-gray-500 dark:bg-white/10"
            }`}>
              {f.is_active ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { label: "Members with Points", value: loyaltyMembers, icon: Users, color: "text-violet-600" },
            { label: "Total Points in Circulation", value: totalPoints.toLocaleString(), icon: Star, color: "text-yellow-500" },
            { label: "Earn Rate", value: `1 pt / Rs. ${earnRate}`, icon: TrendingUp, color: "text-green-600" },
          ].map(s => (
            <div key={s.label} className="bg-gray-50 dark:bg-white/5 rounded-xl p-3 flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg bg-white dark:bg-white/10 flex items-center justify-center shrink-0`}>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1">
          {[
            { id: "settings", label: "Settings", icon: Settings },
            { id: "members",  label: "Top Members", icon: Users },
            { id: "history",  label: "Points History", icon: TrendingUp },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                tab === t.id
                  ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10"
              }`}>
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {tab === "settings" && (
          <form onSubmit={handleSave} className="max-w-xl space-y-6">
            {/* Active toggle */}
            <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Enable Loyalty Program</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Customers earn and redeem points on every POS sale</p>
                </div>
                <button type="button" onClick={() => setForm(x => ({ ...x, is_active: !x.is_active }))}>
                  {f.is_active
                    ? <ToggleRight className="w-9 h-9 text-green-500" />
                    : <ToggleLeft className="w-9 h-9 text-gray-300 dark:text-gray-600" />
                  }
                </button>
              </div>
            </div>

            {/* Earn / redeem rates */}
            <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl p-5 space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Points Rates</h3>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                  Earning Rate — Rs. per 1 point
                </label>
                <div className="flex items-center gap-3">
                  <input type="number" min="1" value={f.rupees_per_point}
                    onChange={e => setForm(x => ({ ...x, rupees_per_point: e.target.value }))}
                    className="w-32 h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Every Rs. {earnRate} spent = 1 point
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                  Redemption Rate — points per Rs. 1 discount
                </label>
                <div className="flex items-center gap-3">
                  <input type="number" min="1" value={f.points_per_rupee}
                    onChange={e => setForm(x => ({ ...x, points_per_rupee: e.target.value }))}
                    className="w-32 h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {redeemRate} points = Rs. 1 discount
                  </p>
                </div>
              </div>

              {/* Preview */}
              <div className="bg-violet-50 dark:bg-violet-500/10 rounded-xl px-4 py-3 text-sm">
                <p className="font-semibold text-violet-900 dark:text-violet-300 mb-1">Example</p>
                <p className="text-violet-700 dark:text-violet-400 text-xs">
                  Customer spends Rs. 5,000 → earns {Math.floor(5000 / earnRate)} points<br />
                  100 points → Rs. {(100 / redeemRate).toFixed(2)} discount
                </p>
              </div>
            </div>

            {/* Tiers */}
            <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl p-5 space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Loyalty Tiers (Lifetime Points)</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Tiers are based on total points ever earned, not current balance.</p>
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
                  <div className="text-lg mb-1"><UiMedal aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
                  <p className="text-xs font-bold text-amber-700 dark:text-amber-400">Bronze</p>
                  <p className="text-xs text-amber-600 dark:text-amber-500 mt-1">0 pts</p>
                </div>
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
                  <div className="text-center">
                    <div className="text-lg mb-1"><UiMedal aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
                    <p className="text-xs font-bold text-gray-700 dark:text-gray-300">Silver</p>
                    <input type="number" min="1" value={f.tier_silver_threshold}
                      onChange={e => setForm(x => ({ ...x, tier_silver_threshold: e.target.value }))}
                      className="w-full h-8 px-2 mt-1 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-center text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-900" />
                    <p className="text-[10px] text-gray-400 mt-0.5">pts threshold</p>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-yellow-50 dark:bg-yellow-500/10 border border-yellow-200 dark:border-yellow-500/20">
                  <div className="text-center">
                    <div className="text-lg mb-1"><UiMedal aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
                    <p className="text-xs font-bold text-yellow-700 dark:text-yellow-400">Gold</p>
                    <input type="number" min="1" value={f.tier_gold_threshold}
                      onChange={e => setForm(x => ({ ...x, tier_gold_threshold: e.target.value }))}
                      className="w-full h-8 px-2 mt-1 rounded-lg border border-yellow-200 dark:border-yellow-500/30 bg-white dark:bg-white/5 text-center text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                    <p className="text-[10px] text-gray-400 mt-0.5">pts threshold</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Expiry */}
            <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">Points Expiry</h3>
              <div className="flex items-center gap-3">
                <input type="number" min="1" value={f.points_expiry_days}
                  onChange={e => setForm(x => ({ ...x, points_expiry_days: e.target.value }))}
                  placeholder="Never"
                  className="w-32 h-10 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                <p className="text-sm text-gray-500 dark:text-gray-400">days after earning (blank = never expire)</p>
              </div>
            </div>

            <button type="submit" disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl text-sm font-bold hover:bg-gray-700 dark:hover:bg-gray-100 disabled:opacity-40 transition-colors">
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : saved ? "Saved!" : "Save Settings"}
            </button>
          </form>
        )}

        {tab === "members" && (
          <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">
            {topCustomers.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-center">
                <Star className="w-8 h-8 text-gray-300 mb-3" />
                <p className="text-sm font-medium text-gray-500">No loyalty members yet</p>
                <p className="text-xs text-gray-400 mt-1">Points are earned when customers buy through POS</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tier</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Balance</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Lifetime</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                  {topCustomers.map((c, idx) => (
                    <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-400 w-5 shrink-0">{idx + 1}</span>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{c.full_name}</p>
                            {c.phone && <p className="text-xs text-gray-400">{c.phone}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded-full capitalize ${TIER_STYLES[c.loyalty_tier] ?? TIER_STYLES.bronze}`}>
                          {c.loyalty_tier}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-gray-900 dark:text-white">
                        {(c.points_balance ?? 0).toLocaleString()} pts
                      </td>
                      <td className="px-5 py-3.5 text-right text-gray-500 dark:text-gray-400">
                        {(c.lifetime_points ?? 0).toLocaleString()} pts
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === "history" && (
          <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">
            {recentTxns.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-center">
                <TrendingUp className="w-8 h-8 text-gray-300 mb-3" />
                <p className="text-sm font-medium text-gray-500">No points transactions yet</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Points</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Balance</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                  {recentTxns.map(t => (
                    <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                      <td className="px-5 py-3">
                        <p className="font-medium text-gray-900 dark:text-white">{t.customers?.full_name ?? "—"}</p>
                        {t.notes && <p className="text-xs text-gray-400">{t.notes}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold capitalize ${TXN_COLORS[t.type] ?? ""}`}>{t.type}</span>
                      </td>
                      <td className={`px-4 py-3 text-right font-bold ${t.points > 0 ? "text-green-600" : "text-red-500"}`}>
                        {t.points > 0 ? "+" : ""}{t.points}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-500 dark:text-gray-400">{t.balance_after}</td>
                      <td className="px-5 py-3 text-right text-xs text-gray-400">
                        {format(new Date(t.created_at), "MMM d, HH:mm")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
