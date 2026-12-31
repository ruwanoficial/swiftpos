import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatCurrency } from "@/lib/utils/format";
import { format, subDays, startOfDay } from "date-fns";
import Link from "next/link";
import { Store, Users, TrendingUp, Clock, CheckCircle, XCircle, AlertTriangle, ArrowRight } from "lucide-react";

export const metadata = { title: "Admin Overview" };

function StatCard({ label, value, sub, icon: Icon, accent = "violet" }) {
  const colors = {
    violet: "text-blue-700 bg-blue-400/10",
    green:  "text-green-700 bg-green-400/10",
    amber:  "text-amber-700 bg-amber-400/10",
    blue:   "text-blue-700 bg-blue-400/10",
    rose:   "text-rose-700 bg-rose-400/10",
  };
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${colors[accent]}`}>
        <Icon className="w-4 h-4" />
      </div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-sm text-slate-600 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
    </div>
  );
}

export default async function AdminOverviewPage() {
  const admin = createAdminClient();

  const today     = startOfDay(new Date()).toISOString();
  const last30    = subDays(new Date(), 30).toISOString();
  const last7     = subDays(new Date(), 7).toISOString();

  const [
    { data: shops },
    { data: subscriptions },
    { data: recentShops },
    { data: totalOrders30 },
  ] = await Promise.all([
    admin.from("shops").select("id, name, slug, created_at, storefront_enabled"),
    admin.from("subscriptions").select("shop_id, plan, status, trial_ends_at, monthly_price"),
    admin.from("shops")
      .select("id, name, slug, created_at, storefront_enabled, subscriptions(plan, status, trial_ends_at)")
      .order("created_at", { ascending: false })
      .limit(8),
    admin.from("orders").select("id, total, shop_id").gte("completed_at", last30),
  ]);

  const totalShops     = shops?.length ?? 0;
  const activeTrials   = subscriptions?.filter(s => s.plan === "trial" && s.status === "active").length ?? 0;
  const paidShops      = subscriptions?.filter(s => s.plan !== "trial" && s.status === "active").length ?? 0;
  const expiredTrials  = subscriptions?.filter(s => s.status === "expired" || s.status === "cancelled").length ?? 0;
  const mrr            = subscriptions?.filter(s => s.status === "active" && s.plan !== "trial")
                           .reduce((s, sub) => s + Number(sub.monthly_price ?? 0), 0) ?? 0;
  const gmv30          = totalOrders30?.reduce((s, o) => s + Number(o.total), 0) ?? 0;

  // Trial expiry alerts
  const expiringTrials = subscriptions?.filter(s => {
    if (s.plan !== "trial" || s.status !== "active") return false;
    const ends = new Date(s.trial_ends_at);
    const daysLeft = Math.ceil((ends - new Date()) / (1000 * 60 * 60 * 24));
    return daysLeft >= 0 && daysLeft <= 3;
  }) ?? [];

  const PLAN_STYLE = {
    trial:      "bg-amber-500/15 text-amber-700",
    starter:    "bg-blue-500/15 text-blue-700",
    pro:        "bg-blue-500/15 text-blue-700",
    enterprise: "bg-green-500/15 text-green-700",
  };
  const STATUS_STYLE = {
    active:    "bg-green-500/15 text-green-700",
    past_due:  "bg-amber-500/15 text-amber-700",
    cancelled: "bg-gray-500/15 text-slate-600",
    expired:   "bg-rose-500/15 text-rose-700",
  };

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3"><div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Overview</h1>
        <p className="text-slate-600 text-sm mt-1">{format(new Date(), "EEEE, MMMM d, yyyy")}</p>
      </div><Link href="/admin/visitors" className="inline-flex items-center gap-2 bg-blue-700 text-white rounded-xl px-4 py-2.5 text-sm font-semibold">Website visitors <ArrowRight size={16}/></Link></div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Shops" value={totalShops} icon={Store} accent="violet"
          sub={`${activeTrials} on trial · ${paidShops} paid`} />
        <StatCard label="MRR" value={formatCurrency(mrr)} icon={TrendingUp} accent="green"
          sub="Monthly recurring revenue" />
        <StatCard label="30-Day GMV" value={formatCurrency(gmv30)} icon={TrendingUp} accent="blue"
          sub="Gross merchandise value" />
        <StatCard label="Active Trials" value={activeTrials} icon={Clock} accent="amber"
          sub={`${expiringTrials.length} expiring in 3 days`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent signups */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl overflow-x-auto">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
            <h2 className="text-sm font-bold text-slate-900">Recent Shops</h2>
            <Link href="/admin/shops" className="text-xs text-blue-700 hover:opacity-70 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {(recentShops ?? []).map(shop => {
              const sub = shop.subscriptions?.[0];
              const trialEnds = sub?.trial_ends_at ? new Date(sub.trial_ends_at) : null;
              const daysLeft = trialEnds ? Math.ceil((trialEnds - new Date()) / (1000 * 60 * 60 * 24)) : null;
              return (
                <Link key={shop.id} href={`/admin/shops/${shop.id}`}
                  className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 transition-colors">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                    <Store className="w-4 h-4 text-blue-700" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{shop.name}</p>
                    <p className="text-xs text-slate-600">
                      {format(new Date(shop.created_at), "MMM d, yyyy")}
                      {shop.storefront_enabled && " · Storefront on"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {sub?.plan && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${PLAN_STYLE[sub.plan] ?? "bg-gray-500/15 text-slate-600"}`}>
                        {sub.plan}
                      </span>
                    )}
                    {sub?.plan === "trial" && daysLeft !== null && (
                      <span className={`text-[10px] font-semibold ${daysLeft <= 3 ? "text-rose-700" : "text-slate-600"}`}>
                        {daysLeft <= 0 ? "Expired" : `${daysLeft}d left`}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Sidebar alerts + quick stats */}
        <div className="flex flex-col gap-4">
          {/* Expiring trials */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
            <div className="px-5 py-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                <h3 className="text-sm font-bold text-slate-900">Trials Expiring Soon</h3>
              </div>
            </div>
            {expiringTrials.length === 0 ? (
              <div className="px-5 py-6 text-center">
                <CheckCircle className="w-6 h-6 text-green-700 mx-auto mb-2" />
                <p className="text-xs text-slate-600">All trials healthy</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {expiringTrials.slice(0, 5).map(sub => {
                  const shop = shops?.find(s => s.id === sub.shop_id);
                  const daysLeft = Math.ceil((new Date(sub.trial_ends_at) - new Date()) / (1000 * 60 * 60 * 24));
                  return (
                    <Link key={sub.shop_id} href={`/admin/shops/${sub.shop_id}`}
                      className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition-colors">
                      <p className="text-sm text-slate-900 truncate">{shop?.name ?? "Unknown"}</p>
                      <span className={`text-xs font-bold flex-shrink-0 ml-2 ${daysLeft <= 1 ? "text-rose-700" : "text-amber-700"}`}>
                        {daysLeft <= 0 ? "Today!" : `${daysLeft}d`}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Plan breakdown */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Plans</h3>
            <div className="space-y-3">
              {["trial", "starter", "pro", "enterprise"].map(plan => {
                const count = subscriptions?.filter(s => s.plan === plan).length ?? 0;
                return (
                  <div key={plan} className="flex items-center justify-between">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${PLAN_STYLE[plan]}`}>{plan}</span>
                    <span className="text-sm font-semibold text-slate-900">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
