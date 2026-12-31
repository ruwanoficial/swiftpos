"use client";
import { Hand as UiHand } from "lucide-react";


import { useState } from "react";
import { PLATFORM_HOST } from "@/lib/utils/domains.mjs";
import Link from "next/link";
import {
  ShoppingCart, Package, Globe, BarChart2,
  Users, Settings, ArrowRight, Check, Sparkles, Clock
} from "lucide-react";

const QUICK_STARTS = [
  {
    icon: Package,
    title: "Add your first product",
    desc: "Upload a product with price, photo, and stock.",
    href: "/products/new",
    color: "bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400",
    action: "Add product",
  },
  {
    icon: ShoppingCart,
    title: "Open the POS terminal",
    desc: "Try a test sale to see how the checkout works.",
    href: "/pos",
    color: "bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400",
    action: "Open POS",
  },
  {
    icon: Globe,
    title: "Customize your storefront",
    desc: "Your theme is ready. Add your logo, review your categories and personalize your homepage.",
    href: "/settings?tab=storefront",
    color: "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400",
    action: "Customize website",
  },
  {
    icon: Settings,
    title: "Customize your shop",
    desc: "Set your logo, colors, and contact info.",
    href: "/settings",
    color: "bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400",
    action: "Open settings",
  },
];

const FEATURES = [
  { icon: ShoppingCart, label: "Full POS Terminal" },
  { icon: Package, label: "Inventory Management" },
  { icon: Globe, label: "Online Storefront" },
  { icon: BarChart2, label: "Reports & Analytics" },
  { icon: Users, label: "Customer Management" },
  { icon: Settings, label: "Staff & Locations" },
];

export default function OnboardingClient({ shop, userName, daysLeft }) {
  const [dismissed, setDismissed] = useState(false);
  const firstName = userName?.split(" ")[0] ?? "there";
  const storefrontUrl = `/store/${shop?.slug}`;

  if (dismissed) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#09090B] flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-violet-100 dark:bg-violet-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-violet-600 dark:text-violet-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">You&apos;re all set!</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Redirecting to your dashboard...</p>
          <Link href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 bg-violet-600 text-white rounded-xl font-semibold text-sm hover:bg-violet-700 transition-colors">
            Go to dashboard <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#09090B]">
      {/* Top bar */}
      <div className="bg-white dark:bg-[#18181B] border-b border-gray-200 dark:border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center font-bold text-white text-sm">S</div>
          <span className="font-bold text-gray-900 dark:text-white">Ceylonra</span>
        </div>
        <button onClick={() => setDismissed(true)}
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
          Skip to dashboard →
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Welcome hero */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-violet-100 dark:bg-violet-500/20 rounded-full text-violet-700 dark:text-violet-300 text-sm font-semibold mb-6">
            <Sparkles className="w-4 h-4" />
            Your shop is ready!
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Welcome, {firstName}! <UiHand aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-lg max-w-lg mx-auto">
            <strong className="text-gray-900 dark:text-white">{shop?.name}</strong> is set up and ready.
            You have <strong className="text-violet-600 dark:text-violet-400">{daysLeft} days</strong> of free trial with premium features at one location.
          </p>
        </div>

        {/* Trial timer */}
        <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl p-5 mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-bold">{daysLeft}-day free trial active</p>
              <p className="text-white/70 text-sm">One location included — no credit card needed</p>
            </div>
          </div>
          <Link href="/billing"
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap">
            See plans →
          </Link>
        </div>

        {/* What's included */}
        <div className="bg-white dark:bg-[#18181B] rounded-2xl border border-gray-200 dark:border-white/10 p-6 mb-6">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Check className="w-5 h-5 text-green-500" />
            Everything is included in your trial
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {FEATURES.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2.5 text-sm text-gray-700 dark:text-gray-300">
                <div className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-white/5 flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
                </div>
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Quick start steps */}
        <div className="mb-8">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Get started in minutes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {QUICK_STARTS.map(({ icon: Icon, title, desc, href, action, color }) => (
              <Link key={title} href={href}
                className="group bg-white dark:bg-[#18181B] rounded-2xl border border-gray-200 dark:border-white/10 p-5 hover:border-violet-300 dark:hover:border-violet-500/40 hover:shadow-lg transition-all">
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{desc}</p>
                    <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-violet-600 dark:text-violet-400 group-hover:gap-2 transition-all">
                      {action} <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Your storefront URL */}
        <div className="bg-white dark:bg-[#18181B] rounded-2xl border border-gray-200 dark:border-white/10 p-5 mb-8">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-500" /> Your online store is live
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Share this link with your customers:
              </p>
              <code className="text-sm font-mono text-violet-600 dark:text-violet-400 mt-1 block">
                {PLATFORM_HOST}{storefrontUrl}
              </code>
            </div>
            <Link href={storefrontUrl} target="_blank"
              className="px-4 py-2 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-sm font-semibold rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors whitespace-nowrap">
              Open store ↗
            </Link>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link href="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-base rounded-2xl transition-colors shadow-lg shadow-violet-500/30">
            Go to dashboard <ArrowRight className="w-5 h-5" />
          </Link>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">
            Need help? WhatsApp us at +94 74 255 6665
          </p>
        </div>
      </div>
    </div>
  );
}
