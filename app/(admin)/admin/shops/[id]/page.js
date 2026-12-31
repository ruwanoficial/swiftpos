import { createAdminClient } from "@/lib/supabase/admin";
import { notFound } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import Link from "next/link";
import ShopAdminActions from "./ShopAdminActions";
import { ArrowLeft, Store, Users, ShoppingBag, Globe, CreditCard } from "lucide-react";

export default async function AdminShopDetailPage({ params }) {
  const { id } = await params;
  const admin = createAdminClient();

  const [
    { data: shop },
    { data: users },
    { data: orders30 },
    { data: subscription },
    { data: storefrontOrders },
  ] = await Promise.all([
    admin.from("shops").select("*").eq("id", id).single(),
    admin.from("users").select("id, full_name, email, role, is_active, created_at, last_login_at").eq("shop_id", id),
    admin.from("orders").select("id, total, status, completed_at")
      .eq("shop_id", id)
      .gte("completed_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
    admin.from("subscriptions").select("*").eq("shop_id", id).single(),
    admin.from("storefront_orders").select("id, total, status, created_at").eq("shop_id", id).limit(5).order("created_at", { ascending: false }),
  ]);

  if (!shop) notFound();

  const rev30 = orders30?.filter(o => o.status === "completed").reduce((s, o) => s + Number(o.total), 0) ?? 0;
  const fmt = v => `Rs. ${Number(v).toLocaleString("en-LK", { minimumFractionDigits: 0 })}`;

  const PLAN_STYLE = {
    trial: "bg-amber-500/15 text-amber-700",
    starter: "bg-blue-500/15 text-blue-700",
    pro: "bg-blue-500/15 text-blue-700",
    enterprise: "bg-green-500/15 text-green-700",
  };

  const trialDaysLeft = subscription?.trial_ends_at
    ? Math.ceil((new Date(subscription.trial_ends_at) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto">
      {/* Back */}
      <Link href="/admin/shops" className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> All Shops
      </Link>

      {/* Shop header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          {shop.logo_url
            ? <img src={shop.logo_url} alt={shop.name} className="w-14 h-14 rounded-2xl object-cover border border-slate-200" />
            : <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center"><Store className="w-7 h-7 text-blue-700" /></div>
          }
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{shop.name}</h1>
            <p className="text-sm text-slate-600">{shop.slug} · {shop.city ?? "No city"}</p>
            {shop.email && <p className="text-xs text-slate-600 mt-0.5">{shop.email}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {subscription?.plan && (
            <span className={`text-xs font-bold px-3 py-1.5 rounded-full uppercase ${PLAN_STYLE[subscription.plan] ?? "bg-gray-500/15 text-slate-600"}`}>
              {subscription.plan}
            </span>
          )}
          {shop.storefront_enabled && (
            <a href={`/store/${shop.slug}`} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-green-500/10 text-green-700 hover:bg-green-500/20 transition-colors">
              <Globe className="w-3 h-3" /> Storefront
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — main details */}
        <div className="lg:col-span-2 space-y-5">

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "30-Day Revenue", value: fmt(rev30), icon: CreditCard, color: "text-green-700 bg-green-400/10" },
              { label: "30-Day Orders", value: orders30?.length ?? 0, icon: ShoppingBag, color: "text-blue-700 bg-blue-400/10" },
              { label: "Staff",  value: users?.length ?? 0, icon: Users, color: "text-blue-700 bg-blue-400/10" },
            ].map(s => (
              <div key={s.label} className="bg-white border border-slate-200 rounded-2xl p-4">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-2 ${s.color}`}>
                  <s.icon className="w-4 h-4" />
                </div>
                <p className="text-xl font-bold text-slate-900">{s.value}</p>
                <p className="text-xs text-slate-600">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Subscription info */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Subscription</h2>
            </div>
            <div className="px-5 py-4 space-y-3">
              {subscription ? (
                <>
                  <Row label="Plan" value={subscription.plan ?? "—"} />
                  <Row label="Status" value={subscription.status ?? "—"} />
                  {subscription.trial_ends_at && (
                    <Row label="Trial ends"
                      value={`${format(new Date(subscription.trial_ends_at), "MMM d, yyyy")} ${trialDaysLeft !== null ? `(${trialDaysLeft <= 0 ? "expired" : `${trialDaysLeft}d left`})` : ""}`}
                      accent={trialDaysLeft !== null && trialDaysLeft <= 3 ? "rose" : undefined}
                    />
                  )}
                  <Row label="Monthly price" value={subscription.monthly_price > 0 ? fmt(subscription.monthly_price) : "Free"} />
                  <Row label="Period" value={subscription.current_period_end ? `Until ${format(new Date(subscription.current_period_end), "MMM d, yyyy")}` : "—"} />
                </>
              ) : (
                <p className="text-sm text-slate-600">No subscription found</p>
              )}
            </div>
          </div>

          {/* Staff */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-bold text-slate-900">Staff · {users?.length ?? 0}</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {(users ?? []).map(u => (
                <div key={u.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{u.full_name}</p>
                    <p className="text-xs text-slate-600">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-2 text-right">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-50 text-slate-600 capitalize">{u.role}</span>
                    {u.last_login_at && (
                      <p className="text-[10px] text-slate-600">{formatDistanceToNow(new Date(u.last_login_at), { addSuffix: true })}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent storefront orders */}
          {storefrontOrders?.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
              <div className="px-5 py-4 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">Recent Online Orders</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {storefrontOrders.map(o => (
                  <div key={o.id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <p className="text-sm font-medium text-slate-900">#{o.order_number ?? "—"}</p>
                      <p className="text-xs text-slate-600">{format(new Date(o.created_at), "MMM d, h:mm a")}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">{fmt(o.total)}</p>
                      <span className="text-[10px] text-slate-600 capitalize">{o.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right — admin actions */}
        <div>
          <ShopAdminActions shop={shop} subscription={subscription} />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, accent }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-slate-600">{label}</span>
      <span className={`text-sm font-medium capitalize ${accent === "rose" ? "text-rose-700" : "text-slate-900"}`}>{value}</span>
    </div>
  );
}
