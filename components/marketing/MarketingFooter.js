
import { Heart as UiHeart } from "lucide-react";
import Link from "next/link";

const WA = "94773705634";

export default function MarketingFooter({ logoUrl = null }) {
  return (
    <footer className="border-t border-white/5 bg-[#0A0A0F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-12">
          {/* Brand */}
          <div className="col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              {logoUrl ? (
                <img src={logoUrl} alt="Ceylonra" className="h-8 w-auto object-contain" />
              ) : (
                <>
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center font-bold text-sm">S</div>
                  <span className="font-bold text-lg text-white">Ceylonra</span>
                </>
              )}
            </div>
            <p className="text-sm text-white/40 leading-relaxed max-w-xs mb-6">
              Cloud POS, inventory management, and online storefront built for Sri Lankan businesses. Start free, no credit card.
            </p>
            <div className="flex gap-3">
              <a href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-[#25D366]/10 border border-[#25D366]/20 flex items-center justify-center text-[#25D366] hover:bg-[#25D366]/20 transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-white/30 mb-4">Product</p>
            <ul className="space-y-2.5 text-sm text-white/50">
              {[
                { href: "/#features", label: "Features" },
                { href: "/#storefront", label: "Storefront" },
                { href: "/#pricing", label: "Pricing" },
                { href: "/hardware", label: "Hardware" },
                { href: "/#faq", label: "FAQ" },
              ].map(l => <li key={l.href}><a href={l.href} className="hover:text-white transition-colors">{l.label}</a></li>)}
            </ul>
          </div>

          {/* Company */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-white/30 mb-4">Company</p>
            <ul className="space-y-2.5 text-sm text-white/50">
              {[
                { href: "/about", label: "About us" },
                { href: "/contact", label: "Contact" },
                { href: "/contact", label: "Support" },
              ].map(l => <li key={l.label}><Link href={l.href} className="hover:text-white transition-colors">{l.label}</Link></li>)}
            </ul>
          </div>

          {/* Get started */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-white/30 mb-4">Get started</p>
            <ul className="space-y-2.5 text-sm text-white/50">
              {[
                { href: "/register", label: "Free trial" },
                { href: "/login", label: "Sign in" },
                { href: `https://wa.me/${WA}`, label: "WhatsApp us", external: true },
                { href: `mailto:support@ceylonra.com`, label: "Email us", external: true },
              ].map(l => (
                <li key={l.label}>
                  {l.external
                    ? <a href={l.href} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">{l.label}</a>
                    : <Link href={l.href} className="hover:text-white transition-colors">{l.label}</Link>
                  }
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/25">© {new Date().getFullYear()} Ceylonra · Built with <UiHeart aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> for Sri Lanka</p>
          <div className="flex items-center gap-5 text-xs text-white/25">
            <span>Colombo, Sri Lanka</span>
            <span>·</span>
            <a href={`mailto:support@ceylonra.com`} className="hover:text-white/50 transition-colors">support@ceylonra.com</a>
            <span>·</span>
            <a href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer" className="hover:text-white/50 transition-colors">+94 77 370 5634</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
