
import { Search as UiSearch, Lightbulb as UiLightbulb, Store as UiStore, Waves as UiWaves, LockOpen as UiLockOpen, Lock as UiLock, Zap as UiZap, Settings as UiSettings } from "lucide-react";
import Link from "next/link";
import MarketingNav from "@/components/marketing/MarketingNavServer";
import MarketingFooter from "@/components/marketing/MarketingFooterServer";

export const metadata = {
  title: "About — SwiftPOS",
  description: "Built by a Sri Lankan team to give every local shop owner a fair shot at competing in the digital age.",
};

const WA = "94773705634";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white overflow-x-hidden">
      <MarketingNav />

      {/* ── Hero ── */}
      <section className="relative pt-36 pb-20 px-4 sm:px-6 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-violet-700/15 rounded-full blur-[120px]" />
        </div>
        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-3 py-1.5 text-xs font-semibold text-violet-300 mb-6">
            🇱🇰 Made in Sri Lanka
          </div>
          <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
            Built for Sri Lanka,<br />
            <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">by Sri Lanka</span>
          </h1>
          <p className="text-xl text-white/50 leading-relaxed max-w-2xl">
            We watched small shop owners struggle with overpriced, outdated software that didn't understand local business. So we built the alternative — affordable, modern, and made for the way Sri Lankan shops actually work.
          </p>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-12 px-4 sm:px-6 border-y border-white/5">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { val: "500+", label: "Businesses", sub: "Shops live on SwiftPOS" },
            { val: "2021", label: "Founded", sub: "4 years of building" },
            { val: "Rs. 2M+", label: "Daily volume", sub: "Processed every day" },
            { val: "9", label: "Provinces", sub: "Across Sri Lanka" },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-bold text-white mb-1">{s.val}</p>
              <p className="text-sm font-semibold text-violet-400 mb-0.5">{s.label}</p>
              <p className="text-xs text-white/30">{s.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Our story ── */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-10">
          <div className="bg-white/3 border border-white/8 rounded-3xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-violet-500/15 flex items-center justify-center text-xl"><UiSearch aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
              <h2 className="text-2xl font-bold">The problem we're solving</h2>
            </div>
            <p className="text-white/60 leading-relaxed mb-4">
              Most POS systems in Sri Lanka charge Rs. 30,000–45,000 upfront, require an on-site technician to install, and are stuck in 2010 with single-computer Windows software. Small business owners are paying a premium for something that doesn't have a mobile version, doesn't sync across devices, and has zero online presence built in.
            </p>
            <p className="text-white/60 leading-relaxed">
              Meanwhile, international platforms like Shopify or Square are built for USD markets — the features they include don't match Sri Lankan payment methods, delivery logistics, or customer behaviour. There was a gap in the market for something genuinely local.
            </p>
          </div>

          <div className="bg-white/3 border border-white/8 rounded-3xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-violet-500/15 flex items-center justify-center text-xl"><UiLightbulb aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
              <h2 className="text-2xl font-bold">What we built</h2>
            </div>
            <p className="text-white/60 leading-relaxed mb-4">
              SwiftPOS is a fully cloud-based platform built on modern technology — Next.js, Supabase (PostgreSQL), and deployed globally on Vercel. It's multi-tenant from day one, meaning your data is completely isolated and protected.
            </p>
            <p className="text-white/60 leading-relaxed">
              We designed every feature around real Sri Lankan shop workflows: WhatsApp as the primary communication channel, LKR pricing, bank transfer payments, multi-staff with flexible roles, and an online storefront that works on the mobile-first Sri Lankan internet.
            </p>
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="py-20 px-4 sm:px-6" style={{ background: "linear-gradient(180deg, transparent, rgba(139,92,246,0.04), transparent)" }}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-sm font-bold uppercase tracking-widest text-violet-400 mb-3">What we stand for</p>
            <h2 className="text-3xl font-bold">Our principles</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                icon: <UiStore aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Every shop deserves a beautiful website",
                body: "Not just big brands. A corner grocery shop should have the same online presence as a mall retailer. SwiftPOS ships a storefront with every account — at no extra cost on any plan.",
              },
              {
                icon: <UiWaves aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Software should be invisible",
                body: "You should think about your customers, not your software. If you notice your POS, it's in the way. We obsess over speed, keyboard shortcuts, and workflow simplicity.",
              },
              {
                icon: "🇱🇰", title: "Local context matters",
                body: "LKR currency, WhatsApp integration, bank transfer payments, Sinhala-speaking support, Poya day holidays — details that international tools miss, and that we never overlook.",
              },
              {
                icon: <UiLockOpen aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Month-to-month, no lock-in",
                body: "If we're not worth it, cancel anytime. No annual contracts, no exit fees, no data hostage. We earn your business every single month.",
              },
              {
                icon: <UiLock aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Your data is yours",
                body: "We never sell data, never use your customer information for marketing, and never share anything with third parties. Row-level security ensures complete multi-tenant isolation.",
              },
              {
                icon: <UiZap aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Ship fast, fix fast",
                body: "We deploy improvements every week. Feature requests from WhatsApp reach production within days, not quarters. You have a direct line to the people building the product.",
              },
            ].map(v => (
              <div key={v.title} className="flex gap-4 bg-white/3 border border-white/8 rounded-2xl p-6">
                <span className="text-2xl shrink-0 mt-0.5">{v.icon}</span>
                <div>
                  <h3 className="font-bold text-white mb-2">{v.title}</h3>
                  <p className="text-white/50 text-sm leading-relaxed">{v.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Timeline ── */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-sm font-bold uppercase tracking-widest text-violet-400 mb-3">Our journey</p>
            <h2 className="text-3xl font-bold">How we got here</h2>
          </div>
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-px bg-white/10" />
            <div className="space-y-8">
              {[
                { year: "2021", title: "The idea", desc: "A simple observation: Sri Lankan shops were stuck with outdated, expensive POS software. We started building an alternative in evenings and weekends." },
                { year: "2022", title: "First customers", desc: "The first 10 shops started using SwiftPOS. We learned more from those first users than from all our planning combined. Daily feedback loops shaped the product." },
                { year: "2023", title: "Storefront launch", desc: "We shipped the online storefront feature — giving every shop owner a real e-commerce presence. The response was beyond what we expected." },
                { year: "2024", title: "500 shops", desc: "Passed 500 active businesses across 9 provinces. Launched invoicing, loyalty programs, and the hardware bundle program." },
                { year: "2025", title: "Today", desc: "5 premium storefront themes, custom domain support, PayHere card payments, and a full theme builder live. We're just getting started." },
              ].map(e => (
                <div key={e.year} className="flex gap-6 pl-4">
                  <div className="w-5 h-5 rounded-full bg-violet-600 border-2 border-violet-400 shrink-0 mt-1 relative z-10 -ml-2.5" />
                  <div className="pb-2">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-xs font-bold text-violet-400 uppercase tracking-widest">{e.year}</span>
                    </div>
                    <h3 className="font-bold text-white mb-1">{e.title}</h3>
                    <p className="text-white/50 text-sm leading-relaxed">{e.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Tech stack ── */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto bg-white/3 border border-white/8 rounded-3xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-violet-500/15 flex items-center justify-center text-xl"><UiSettings aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
            <h2 className="text-2xl font-bold">How it's built</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {[
              { name: "Next.js 15", role: "Frontend & API" },
              { name: "Supabase", role: "Database & Auth" },
              { name: "PostgreSQL", role: "Data storage" },
              { name: "Vercel", role: "Hosting & CDN" },
            ].map(t => (
              <div key={t.name} className="bg-white/5 border border-white/8 rounded-xl p-3 text-center">
                <p className="font-bold text-white text-sm">{t.name}</p>
                <p className="text-white/40 text-xs mt-0.5">{t.role}</p>
              </div>
            ))}
          </div>
          <p className="text-white/50 text-sm leading-relaxed">
            Multi-tenant from day one — your data is completely isolated from every other shop via row-level security policies at the database level. Hosted on AWS infrastructure through Supabase, deployed globally via Vercel's edge network for the fastest load times in Sri Lanka.
          </p>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-4 sm:px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-violet-700/15 rounded-full blur-[80px]" />
        </div>
        <div className="relative max-w-xl mx-auto">
          <h2 className="text-4xl font-bold mb-4">Try it free for 3 days</h2>
          <p className="text-white/50 mb-10 text-lg">No credit card. No installation. Cancel anytime.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register"
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl font-bold text-lg hover:opacity-90 transition-all shadow-xl shadow-violet-500/20">
              Get started →
            </Link>
            <a href={`https://wa.me/${WA}?text=Hi! I want to know more about SwiftPOS.`}
              target="_blank" rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold text-lg hover:bg-white/10 transition-all">
              Ask us on WhatsApp
            </a>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
