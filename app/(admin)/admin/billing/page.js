import Transfers from "@/components/billing/Transfers";
import {createClient} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatCurrency } from "@/lib/utils/format";
import { format } from "date-fns";
import Link from "next/link";
import { TrendingUp, DollarSign, ChevronRight } from "lucide-react";

export const metadata = { title: "Billing — Admin" };

export default async function AdminBillingPage() {
  const {data:{user}}=await (await createClient()).auth.getUser();
  if(!user?.email || user.email!==process.env.SUPER_ADMIN_EMAIL?.trim())redirect("/dashboard");
  const admin = createAdminClient();

  const { data: subscriptions } = await admin
    .from("subscriptions")
    .select("*, shops(id, name, slug)")
    .order("created_at", { ascending: false });

  const active  = subscriptions?.filter(s => s.status === "active" && s.plan !== "trial") ?? [];
  const trial   = subscriptions?.filter(s => s.plan === "trial") ?? [];
  const expired = subscriptions?.filter(s => ["expired","cancelled"].includes(s.status)) ?? [];
  const mrr     = active.reduce((s, sub) => s + Number(sub.monthly_price ?? 0), 0);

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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Billing</h1>
        <p className="text-sm text-slate-600 mt-0.5">Subscription revenue across all shops</p>
      </div>

      <Transfers shops={(subscriptions||[]).map(s=>s.shops).filter(Boolean)}/>
      {/* MRR cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <TrendingUp className="w-5 h-5 text-green-700 mb-2" />
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(mrr)}</p>
          <p className="text-xs text-slate-600 mt-0.5">Monthly Recurring Revenue</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <DollarSign className="w-5 h-5 text-blue-700 mb-2" />
          <p className="text-2xl font-bold text-slate-900">{active.length}</p>
          <p className="text-xs text-slate-600 mt-0.5">Paid subscriptions</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <DollarSign className="w-5 h-5 text-amber-700 mb-2" />
          <p className="text-2xl font-bold text-slate-900">{trial.length}</p>
          <p className="text-xs text-slate-600 mt-0.5">Active trials</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <DollarSign className="w-5 h-5 text-rose-700 mb-2" />
          <p className="text-2xl font-bold text-slate-900">{expired.length}</p>
          <p className="text-xs text-slate-600 mt-0.5">Churned</p>
        </div>
      </div>

      {/* All subscriptions */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">All Subscriptions</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Shop</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Plan</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Renews</th>
              <th className="text-right px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">MRR</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(subscriptions ?? []).map(sub => (
              <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-3.5 font-medium text-slate-900">{sub.shops?.name ?? "—"}</td>
                <td className="px-6 py-3.5">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${PLAN_STYLE[sub.plan] ?? "bg-gray-500/15 text-slate-600"}`}>{sub.plan}</span>
                </td>
                <td className="px-6 py-3.5">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[sub.status] ?? "bg-gray-500/15 text-slate-600"}`}>{sub.status}</span>
                </td>
                <td className="px-6 py-3.5 text-slate-600 text-xs">
                  {sub.plan === "trial"
                    ? sub.trial_ends_at ? `Trial ends ${format(new Date(sub.trial_ends_at), "MMM d")}` : "—"
                    : sub.current_period_end ? format(new Date(sub.current_period_end), "MMM d, yyyy") : "—"}
                </td>
                <td className="px-6 py-3.5 text-right font-semibold text-slate-900">
                  {Number(sub.monthly_price) > 0 ? formatCurrency(sub.monthly_price) : <span className="text-slate-600">—</span>}
                </td>
                <td className="px-6 py-3.5">
                  {sub.shops?.id && (
                    <Link href={`/admin/shops/${sub.shops.id}`} className="flex justify-end text-blue-700 hover:opacity-70">
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
