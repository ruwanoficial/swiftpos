
import { Mail as UiMail, Gift as UiGift, Clock as UiClock, MapPin as UiMapPin, Building2 as UiBuilding2, Phone as UiPhone } from "lucide-react";
import Link from "next/link";
import MarketingNav from "@/components/marketing/MarketingNavServer";
import MarketingFooter from "@/components/marketing/MarketingFooterServer";

export const metadata = {
  alternates:{canonical:"/contact"},
  title: "Contact our Sri Lanka team",
  description: "Get in touch with the Ceylonra team. WhatsApp, email, or visit us in Colombo.",
};

const WA = "94773705634";
const EMAIL = "support@ceylonra.com";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white overflow-x-hidden">
      <MarketingNav />

      {/* ── Hero ── */}
      <section className="relative pt-36 pb-16 px-4 sm:px-6 text-center overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-green-700/10 rounded-full blur-[120px]" />
        </div>
        <div className="relative max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-3 py-1.5 text-xs font-semibold text-green-300 mb-6">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Usually responds in under 30 minutes
          </div>
          <h1 className="text-5xl font-bold mb-4">Get in touch</h1>
          <p className="text-white/50 text-lg leading-relaxed">
            We're a small team and we respond fast. WhatsApp is always the quickest way to reach us — but choose whatever works for you.
          </p>
        </div>
      </section>

      {/* ── Main contact channels ── */}
      <section className="py-10 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">

          {/* WhatsApp */}
          <a href={`https://wa.me/${WA}?text=Hi%2C%20I%20have%20a%20question%20about%20Ceylon%20POS`}
            target="_blank" rel="noopener noreferrer"
            className="group bg-[#25D366]/8 border border-[#25D366]/20 hover:border-[#25D366]/40 hover:bg-[#25D366]/12 rounded-3xl p-7 text-center transition-all">
            <div className="w-14 h-14 bg-[#25D366]/15 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform">
              <svg className="w-7 h-7 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </div>
            <h3 className="font-bold text-white text-lg mb-2">WhatsApp</h3>
            <p className="text-sm text-white/50 mb-4 leading-relaxed">Fastest response — usually under 30 minutes during business hours. For sales, support, and demos.</p>
            <div className="inline-flex items-center gap-2 text-[#25D366] font-semibold text-sm">
              +94 77 370 5634 <span>→</span>
            </div>
          </a>

          {/* Email */}
          <a href={`mailto:${EMAIL}`}
            className="group bg-white/3 border border-white/8 hover:border-white/18 hover:bg-white/5 rounded-3xl p-7 text-center transition-all">
            <div className="w-14 h-14 bg-violet-500/10 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform text-3xl">
              <UiMail aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>
            </div>
            <h3 className="font-bold text-white text-lg mb-2">Email</h3>
            <p className="text-sm text-white/50 mb-4 leading-relaxed">For detailed questions, bug reports, and billing inquiries. We reply within 4 hours on weekdays.</p>
            <div className="inline-flex items-center gap-2 text-violet-400 font-semibold text-sm">
              {EMAIL}
            </div>
          </a>

          {/* Trial extension */}
          <div className="bg-indigo-500/8 border border-indigo-500/20 rounded-3xl p-7 text-center">
            <div className="w-14 h-14 bg-indigo-500/15 rounded-2xl flex items-center justify-center mx-auto mb-5 text-3xl">
              <UiGift aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>
            </div>
            <h3 className="font-bold text-white text-lg mb-2">Plan support</h3>
            <p className="text-sm text-white/50 mb-4 leading-relaxed">Need help choosing a plan or uploading your payment slip? Ask us on WhatsApp.</p>
            <a href={`https://wa.me/${WA}?text=Hi%2C%20I%20need%20help%20with%20billing`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-indigo-400 font-semibold text-sm hover:text-indigo-300 transition-colors">
              Ask about billing →
            </a>
          </div>
        </div>

        {/* Quick WhatsApp topics */}
        <div className="max-w-4xl mx-auto mb-12">
          <h2 className="text-lg font-bold text-white mb-5">Quick WhatsApp — tap to start a conversation</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { label: "I want to see a live demo", msg: "Hi! I'd like to see a live demo of Ceylonra for my shop." },
              { label: "I need help with setup", msg: "Hi! I need help setting up my Ceylonra account." },
              { label: "I want to order hardware", msg: "Hi! I'd like to order a POS hardware bundle." },
              { label: "I have a billing question", msg: "Hi! I have a question about my Ceylonra billing." },
              { label: "I want to extend my trial", msg: "Hi! I'd like to extend my free trial please." },
              { label: "I want to report a bug", msg: "Hi! I'd like to report a bug I found in Ceylonra." },
            ].map(item => (
              <a key={item.label}
                href={`https://wa.me/${WA}?text=${encodeURIComponent(item.msg)}`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-3 px-4 py-3.5 bg-white/3 border border-white/8 hover:border-[#25D366]/30 hover:bg-[#25D366]/5 rounded-2xl text-sm text-white/70 hover:text-white transition-all group">
                <svg className="w-4 h-4 text-[#25D366] shrink-0 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                {item.label}
              </a>
            ))}
          </div>
        </div>

        {/* Info grid */}
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Business hours */}
          <div className="bg-white/3 border border-white/8 rounded-3xl p-7">
            <h3 className="font-bold text-white text-lg mb-5 flex items-center gap-2">
              <UiClock aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Business hours
            </h3>
            <ul className="space-y-3">
              {[
                ["Monday – Friday", "8:30 AM – 6:00 PM", true],
                ["Saturday", "9:00 AM – 1:00 PM", true],
                ["Sunday & Poya days", "Closed", false],
              ].map(([day, time, open]) => (
                <li key={day} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <span className="text-sm text-white/55">{day}</span>
                  <span className={`text-sm font-semibold ${open ? "text-white" : "text-white/25"}`}>{time}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-white/25 mt-4">Sri Lanka Standard Time (GMT +5:30)</p>
            <p className="text-xs text-white/35 mt-2">WhatsApp messages received outside hours will be responded to first thing the next business morning.</p>
          </div>

          {/* What we help with */}
          <div className="bg-white/3 border border-white/8 rounded-3xl p-7">
            <h3 className="font-bold text-white text-lg mb-5">What we can help with</h3>
            <ul className="space-y-3">
              {[
                "Product demos & walkthroughs",
                "Account setup & onboarding",
                "Trial extensions",
                "Plan upgrades & billing",
                "Hardware orders & delivery",
                "Custom domain setup",
                "Data import & migration",
                "Feature requests & bug reports",
              ].map(item => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-white/60">
                  <span className="w-4 h-4 rounded-full bg-green-500/15 border border-green-500/25 flex items-center justify-center text-[9px] text-green-400 shrink-0">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Location */}
          <div className="bg-white/3 border border-white/8 rounded-3xl p-7">
            <h3 className="font-bold text-white text-lg mb-5 flex items-center gap-2">
              <UiMapPin aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Where we are
            </h3>
            <p className="text-white/60 text-sm leading-relaxed mb-4">
              We're a remote-first team based in Sri Lanka, primarily in Colombo. We serve businesses across all 9 provinces.
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-white/50">
                <span className="text-base"><UiBuilding2 aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span> Colombo, Sri Lanka
              </div>
              <div className="flex items-center gap-2 text-white/50">
                <span className="text-base"><UiPhone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
                <a href={`tel:+${WA}`} className="hover:text-white transition-colors">+94 77 370 5634</a>
              </div>
              <div className="flex items-center gap-2 text-white/50">
                <span className="text-base"><UiMail aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
                <a href={`mailto:${EMAIL}`} className="hover:text-white transition-colors">{EMAIL}</a>
              </div>
            </div>
          </div>

          {/* FAQ quick links */}
          <div className="bg-white/3 border border-white/8 rounded-3xl p-7">
            <h3 className="font-bold text-white text-lg mb-5">Quick answers</h3>
            <ul className="space-y-3">
              {[
                ["Is there a free trial?", "Yes. Try premium features at one location for 3 days without a credit card."],
                ["How do I pay?", "Bank transfer. We activate within a few hours."],
                ["Can I use my own domain?", "Yes, on Pro and Enterprise plans."],
                ["Does it work offline?", "Yes, the POS works offline and syncs back."],
              ].map(([q, a]) => (
                <li key={q} className="py-2 border-b border-white/5 last:border-0">
                  <p className="text-sm font-semibold text-white mb-0.5">{q}</p>
                  <p className="text-xs text-white/45">{a}</p>
                </li>
              ))}
            </ul>
            <a href="/#faq" className="inline-flex items-center gap-1 text-violet-400 hover:text-violet-300 text-sm font-semibold mt-4 transition-colors">
              View all FAQs →
            </a>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-4 sm:px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-violet-700/12 rounded-full blur-[80px]" />
        </div>
        <div className="relative max-w-xl mx-auto">
          <h2 className="text-4xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-white/50 mb-10 text-lg">Try Ceylonra free for 3 days — no credit card, no installation required.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register"
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl font-bold text-lg hover:opacity-90 transition-all shadow-xl shadow-violet-500/20">
              Start free trial →
            </Link>
            <a href={`https://wa.me/${WA}?text=Hi! I'm interested in Ceylonra.`}
              target="_blank" rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold text-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2">
              <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              WhatsApp us
            </a>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
