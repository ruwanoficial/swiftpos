import { createAdminClient } from "@/lib/supabase/admin";
import { format } from "date-fns";
import Link from "next/link";
import { Store, ChevronRight, Globe } from "lucide-react";

export const metadata = { title: "All Shops — Admin" };

const PLAN_STYLE = {
  trial:      "bg-amber-500/15 text-amber-400",
  starter:    "bg-blue-500/15 text-blue-400",
  pro:        "bg-violet-500/15 text-violet-400",
  enterprise: "bg-green-500/15 text-green-400",
};
const STATUS_STYLE = {
  active:    "bg-green-500/15 text-green-400",
  past_due:  "bg-amber-500/15 text-amber-400",
  cancelled: "bg-gray-500/15 text-gray-400",
  expired:   "bg-rose-500/15 text-rose-400",
};

export default async function AdminShopsPage() {
  const admin = createAdminClient();

  const { data: shops } = await admin
    .from("shops")
    .select("id, name, slug, email, city, created_at, storefront_enabled, subscriptions(plan, status, trial_ends_at, monthly_price)")
    .order("created_at", { ascending: false });

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Shops</h1>
          <p className="text-sm text-gray-500 mt-0.5">{shops?.length ?? 0} total</p>
        </div>
      </div>

      <div className="bg-[#111] border border-white/8 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-white/8 bg-white/3">
            <tr>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Shop</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Plan</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined</th>
              <th className="text-right px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">MRR</th>
              <th className="px-6 py-3.5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {(shops ?? []).map(shop => {
              const sub = shop.subscriptions?.[0];
              const daysLeft = sub?.trial_ends_at
                ? Math.ceil((new Date(sub.trial_ends_at) - new Date()) / (1000 * 60 * 60 * 24))
                : null;
              return (
                <tr key={shop.id} className="hover:bg-white/3 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-violet-500/10 flex items-center justify-center flex-shrink-0">
                        <Store className="w-4 h-4 text-violet-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate">{shop.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className="text-xs text-gray-500">{shop.slug}</p>
                          {shop.storefront_enabled && (
                            <Globe className="w-3 h-3 text-green-400" />
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {sub?.plan ? (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${PLAN_STYLE[sub.plan] ?? "bg-gray-500/15 text-gray-400"}`}>
                        {sub.plan}
                      </span>
                    ) : <span className="text-gray-600">—</span>}
                    {sub?.plan === "trial" && daysLeft !== null && (
                      <p className={`text-[10px] mt-1 font-medium ${daysLeft <= 3 ? "text-rose-400" : daysLeft <= 7 ? "text-amber-400" : "text-gray-500"}`}>
                        {daysLeft <= 0 ? "Expired" : `${daysLeft}d left`}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {sub?.status ? (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[sub.status] ?? "bg-gray-500/15 text-gray-400"}`}>
                        {sub.status}
                      </span>
                    ) : <span className="text-gray-600">—</span>}
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-xs">
                    {format(new Date(shop.created_at), "MMM d, yyyy")}
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-white">
                    {sub?.monthly_price > 0 ? formatCurrencySimple(sub.monthly_price) : <span className="text-gray-600">—</span>}
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/admin/shops/${shop.id}`}
                      className="flex items-center justify-end text-violet-400 hover:opacity-70 transition-opacity">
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
