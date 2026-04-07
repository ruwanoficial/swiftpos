import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export const metadata = { title: "Billing & Plans" };

function WAIcon() {
  return (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: "Rs. 2,490",
    period: "/month",
    tagline: "Perfect for small shops just starting out",
    color: "#4338CA",
    features: [
      "500 products",
      "5 staff accounts",
      "1 location",
      "Online storefront",
      "Quotations & invoices",
      "Email support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "Rs. 3,999",
    period: "/month",
    tagline: "Everything you need to run a serious business",
    color: "#7C3AED",
    featured: true,
    features: [
      "5,000 products",
      "20 staff accounts",
      "3 locations",
      "Online storefront",
      "Custom domain",
      "WhatsApp & PayHere payments",
      "Priority support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Rs. 9,999",
    period: "/month",
    tagline: "For businesses with multiple stores",
    color: "#0F766E",
    features: [
      "Unlimited products & staff",
      "10 locations",
      "Everything in Pro",
      "API access",
      "White-label option",
      "Dedicated account manager",
    ],
  },
];

export default async function BillingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const { data: shop } = await supabase.from("shops").select("name, slug").eq("id", profile.shop_id).single();
  const { data: sub } = await supabase.from("subscriptions").select("*").eq("shop_id", profile.shop_id).single();

  const now = new Date();
  const trialEnds = sub?.trial_ends_at ? new Date(sub.trial_ends_at) : null;
  const daysLeft = trialEnds ? Math.max(0, Math.ceil((trialEnds - now) / (1000 * 60 * 60 * 24))) : 0;
  const isOnTrial = sub?.plan === "trial";
  const isExpired = isOnTrial && daysLeft === 0;

  function waLink(plan) {
    const msg = encodeURIComponent(
      `Hi! I want to upgrade my SwiftPOS account.\n\nShop: ${shop.name}\nSlug: ${shop.slug}\nPlan: ${plan.name} — ${plan.price}/month\n\nPlease send me payment details.`
    );
    return `https://wa.me/94773705634?text=${msg}`;
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Billing & Plans</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Manage your subscription and view your current plan.
        </p>
      </div>

      {/* Trial expired banner */}
      {isExpired && (
        <div className="mb-6 rounded-2xl p-5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 flex flex-col sm:flex-row items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-500/20 flex items-center justify-center text-xl shrink-0">⏰</div>
          <div className="flex-1">
            <h3 className="font-bold text-red-900 dark:text-red-300">Your trial has ended</h3>
            <p className="text-sm text-red-700 dark:text-red-400 mt-1">
              Your 3-day free trial for <strong>{shop.name}</strong> has expired. Choose a plan below to continue using SwiftPOS. Your data is safe and will not be deleted.
            </p>
          </div>
          <a
            href={`https://wa.me/94773705634?text=${encodeURIComponent(`Hi! My SwiftPOS trial expired.\n\nShop: ${shop.name}\nSlug: ${shop.slug}\n\nCan I get a 7-day extension please?`)}`}
            target="_blank" rel="noopener noreferrer"
            className="shrink-0 flex items-center gap-2 bg-green-500 hover:bg-green-400 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors">
            <WAIcon />
            Extend free (7 days)
          </a>
        </div>
      )}

      {/* Trial countdown */}
      {isOnTrial && !isExpired && (
        <div className="mb-6 rounded-2xl p-5 bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-500/20 flex flex-col items-center justify-center shrink-0">
              <span className="text-lg font-bold text-violet-700 dark:text-violet-300 leading-none">{daysLeft}</span>
              <span className="text-[9px] text-violet-500">days</span>
            </div>
            <div>
              <h3 className="font-bold text-violet-900 dark:text-violet-200">Free trial active</h3>
              <p className="text-sm text-violet-700 dark:text-violet-400">
                You have {daysLeft} day{daysLeft !== 1 ? "s" : ""} left. All features are unlocked.
              </p>
            </div>
          </div>
          <a
            href={`https://wa.me/94773705634?text=${encodeURIComponent(`Hi! I'd like to extend my SwiftPOS trial.\n\nShop: ${shop.name}\nSlug: ${shop.slug}\n\nCan I get a 7-day extension please?`)}`}
            target="_blank" rel="noopener noreferrer"
            className="shrink-0 flex items-center gap-2 bg-green-500 hover:bg-green-400 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors">
            <WAIcon />
            Extend for free
          </a>
        </div>
      )}

      {/* Active paid plan */}
      {!isOnTrial && sub?.status === "active" && (
        <div className="mb-6 rounded-2xl p-5 bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-500/20 flex items-center justify-center text-xl shrink-0">✅</div>
          <div>
            <h3 className="font-bold text-green-900 dark:text-green-300">
              {PLANS.find((p) => p.id === sub.plan)?.name ?? sub.plan} Plan — Active
            </h3>
            {sub.current_period_end && (
              <p className="text-sm text-green-700 dark:text-green-400 mt-0.5">
                Next billing: {new Date(sub.current_period_end).toLocaleDateString("en-LK", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Plan cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {PLANS.map((plan) => {
          const isCurrent = sub?.plan === plan.id && !isExpired;
          return (
            <div key={plan.id}
              className={`relative rounded-2xl flex flex-col overflow-hidden transition-all ${
                plan.featured
                  ? "shadow-2xl shadow-violet-500/20"
                  : "border border-gray-200 dark:border-white/10"
              }`}>
              {plan.featured && (
                <div className="absolute inset-0 bg-gradient-to-b from-violet-600 to-indigo-700" />
              )}
              {!plan.featured && (
                <div className="absolute inset-0 bg-white dark:bg-[#1C1C1E]" />
              )}

              <div className="relative">
                {plan.featured && (
                  <div className="text-center py-2 text-[10px] font-bold tracking-widest text-white/70 bg-white/10">
                    MOST POPULAR
                  </div>
                )}

                <div className="px-6 pt-6 pb-4">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className={`font-bold text-xl ${plan.featured ? "text-white" : "text-gray-900 dark:text-white"}`}>
                      {plan.name}
                    </h3>
                    {isCurrent && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400">
                        Current
                      </span>
                    )}
                  </div>
                  <p className={`text-xs mb-4 ${plan.featured ? "text-white/60" : "text-gray-500 dark:text-gray-400"}`}>
                    {plan.tagline}
                  </p>
                  <div className="flex items-baseline gap-1 mb-5">
                    <span className={`text-3xl font-bold ${plan.featured ? "text-white" : "text-gray-900 dark:text-white"}`}>
                      {plan.price}
                    </span>
                    <span className={`text-sm ${plan.featured ? "text-white/50" : "text-gray-400"}`}>/month</span>
                  </div>

                  <ul className="space-y-2 mb-6">
                    {plan.features.map((f) => (
                      <li key={f} className={`flex items-center gap-2 text-sm ${plan.featured ? "text-white/90" : "text-gray-600 dark:text-gray-300"}`}>
                        <svg className={`w-4 h-4 shrink-0 ${plan.featured ? "text-green-300" : "text-green-500"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                        {f}
                      </li>
                    ))}
                  </ul>

                  {isCurrent ? (
                    <div className={`w-full py-2.5 rounded-xl text-sm font-bold text-center border ${
                      plan.featured ? "border-white/30 text-white/60" : "border-gray-200 dark:border-white/10 text-gray-400"
                    }`}>
                      Current plan
                    </div>
                  ) : (
                    <a href={waLink(plan)} target="_blank" rel="noopener noreferrer"
                      className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90 hover:shadow-lg ${
                        plan.featured ? "bg-white text-violet-700" : "bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                      }`}>
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                      Get {plan.name}
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* How to pay */}
      <div className="rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1C1C1E] overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-white/10">
          <h2 className="font-semibold text-gray-900 dark:text-white">How to subscribe</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Simple 3-step process</p>
        </div>
        <div className="px-6 py-5">
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { step: "1", title: "Choose your plan", desc: "Click 'Get Plan' on any card above. This will open a WhatsApp message to our team." },
              { step: "2", title: "Complete payment", desc: "Pay via bank transfer (details in Settings → Billing). Send the payment receipt to our WhatsApp." },
              { step: "3", title: "Account activated", desc: "We'll activate your account within 24 hours of confirming payment. No credit card required." },
            ].map((item) => (
              <li key={item.step} className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-sm font-bold flex items-center justify-center shrink-0">
                  {item.step}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
