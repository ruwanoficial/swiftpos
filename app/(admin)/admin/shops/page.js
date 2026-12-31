import { createAdminClient } from "@/lib/supabase/admin";
import { format } from "date-fns";
import Link from "next/link";
import { Store, ChevronRight, Globe } from "lucide-react";

export const metadata = { title: "All Shops — Admin" };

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

export default async function AdminShopsPage() {
  const admin = createAdminClient();

  const { data: shops } = await admin
    .from("shops")
    .select("id, name, slug, email, city, created_at, storefront_enabled, subscriptions(plan, status, trial_ends_at, monthly_price)")
    .order("created_at", { ascending: false });

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Shops</h1>
          <p className="text-sm text-slate-600 mt-0.5">{shops?.length ?? 0} total</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Shop</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Plan</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Joined</th>
              <th className="text-right px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">MRR</th>
              <th className="px-6 py-3.5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(shops ?? []).map(shop => {
              const sub = shop.subscriptions?.[0];
              const daysLeft = sub?.trial_ends_at
                ? Math.ceil((new Date(sub.trial_ends_at) - new Date()) / (1000 * 60 * 60 * 24))
                : null;
              return (
                <tr key={shop.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                        <Store className="w-4 h-4 text-blue-700" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{shop.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className="text-xs text-slate-600">{shop.slug}</p>
                          {shop.storefront_enabled && (
                            <Globe className="w-3 h-3 text-green-700" />
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {sub?.plan ? (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${PLAN_STYLE[sub.plan] ?? "bg-gray-500/15 text-slate-600"}`}>
                        {sub.plan}
                      </span>
                    ) : <span className="text-slate-600">—</span>}
                    {sub?.plan === "trial" && daysLeft !== null && (
                      <p className={`text-[10px] mt-1 font-medium ${daysLeft <= 3 ? "text-rose-700" : daysLeft <= 7 ? "text-amber-700" : "text-slate-600"}`}>
                        {daysLeft <= 0 ? "Expired" : `${daysLeft}d left`}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {sub?.status ? (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[sub.status] ?? "bg-gray-500/15 text-slate-600"}`}>
                        {sub.status}
                      </span>
                    ) : <span className="text-slate-600">—</span>}
                  </td>
                  <td className="px-6 py-4 text-slate-600 text-xs">
                    {format(new Date(shop.created_at), "MMM d, yyyy")}
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-slate-900">
                    {sub?.monthly_price > 0 ? formatCurrencySimple(sub.monthly_price) : <span className="text-slate-600">—</span>}
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/admin/shops/${shop.id}`}
                      className="flex items-center justify-end text-blue-700 hover:opacity-70 transition-opacity">
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatCurrencySimple(v) {
  return `Rs. ${Number(v).toLocaleString("en-LK", { minimumFractionDigits: 0 })}`;
}
