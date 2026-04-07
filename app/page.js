import Link from "next/link";
import MarketingNav from "@/components/marketing/MarketingNavServer";
import MarketingFooter from "@/components/marketing/MarketingFooterServer";

export const metadata = {
  title: "SwiftPOS — Cloud POS & Online Store for Sri Lankan Businesses",
  description: "All-in-one POS, inventory management, invoicing, and beautiful online storefront for Sri Lankan shops. Start free for 3 days — no credit card.",
  keywords: "POS Sri Lanka, point of sale, inventory management, online store, SwiftPOS, cloud POS",
  openGraph: {
    title: "SwiftPOS — Cloud POS for Sri Lankan Businesses",
    description: "Run your shop, manage inventory, and launch an online store — built for Sri Lanka.",
    url: "https://swiftpos.lk",
    siteName: "SwiftPOS",
    locale: "en_LK",
    type: "website",
  },
};

const WA = "94773705634";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white overflow-x-hidden">
      <MarketingNav />

      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="relative pt-36 pb-20 px-4 sm:px-6 text-center overflow-hidden">
        {/* Background glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-violet-700/20 rounded-full blur-[130px]" />
          <div className="absolute top-32 left-1/4 w-[350px] h-[350px] bg-indigo-700/15 rounded-full blur-[90px]" />
          <div className="absolute top-40 right-1/4 w-[250px] h-[250px] bg-purple-600/10 rounded-full blur-[70px]" />
          {/* Grid */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        </div>

        <div className="relative max-w-5xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/25 rounded-full px-4 py-1.5 text-sm text-violet-300 mb-8">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            New: 5 fully custom storefront themes live now
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.05] tracking-tight mb-6">
            The complete platform for{" "}
            <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
              Sri Lankan shops
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
            POS terminal, inventory management, invoicing, and a beautiful online storefront — all in one platform built for the way Sri Lankan businesses actually work.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
            <Link href="/register"
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl font-semibold text-lg hover:from-violet-500 hover:to-indigo-500 transition-all shadow-xl shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.02]">
              Start free — 3 day trial
            </Link>
            <a href={`https://wa.me/${WA}?text=Hi! I'd like to see a demo of SwiftPOS.`}
              target="_blank" rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 rounded-2xl font-semibold text-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2">
              <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              WhatsApp demo
            </a>
          </div>
          <p className="text-sm text-white/25">No credit card · Setup in 5 minutes · Cancel anytime</p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mt-10 flex-wrap">
            {[
              { val: "500+", label: "Shops using SwiftPOS" },
              { val: "Rs. 2M+", label: "Processed daily" },
              { val: "5 themes", label: "Storefront styles" },
              { val: "3 days", label: "Free trial" },
            ].map(s => (
              <div key={s.label} className="text-center">
                <p className="text-2xl font-bold text-white">{s.val}</p>
                <p className="text-xs text-white/35 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Dashboard mockup */}
        <div className="relative max-w-6xl mx-auto mt-16">
          <div className="absolute -inset-4 bg-gradient-to-b from-transparent via-transparent to-[#0A0A0F] z-10 pointer-events-none" />
          <div className="bg-gradient-to-b from-white/8 to-white/3 border border-white/10 rounded-3xl p-1.5 shadow-2xl shadow-black/50">
            <div className="bg-[#0D0D17] rounded-2xl overflow-hidden">
              {/* Browser chrome */}
              <div className="flex items-center gap-2 px-4 py-3 bg-[#0A0A12] border-b border-white/5">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/50" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                  <div className="w-3 h-3 rounded-full bg-green-500/50" />
                </div>
                <div className="flex-1 mx-4 bg-white/5 rounded-lg px-3 py-1 text-xs text-white/25 text-center font-mono">
                  app.swiftpos.lk/dashboard
                </div>
                <div className="w-4 h-4 bg-white/10 rounded" />
              </div>
              {/* Dashboard UI */}
              <div className="p-5 flex gap-4 min-h-[340px]">
                {/* Sidebar */}
                <div className="w-48 shrink-0 space-y-0.5">
                  <div className="flex items-center gap-2 p-3 mb-3">
                    <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-xs font-bold">S</div>
                    <span className="text-xs font-bold text-white/60">SwiftPOS</span>
                  </div>
                  {[["📊","Dashboard", true],["🖥️","POS Terminal",false],["📦","Products",false],["🛒","Orders",false],["👥","Customers",false],["📈","Reports",false],["🌐","Storefront",false]].map(([icon,label,active]) => (
                    <div key={label} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${active ? "bg-violet-500/20 text-violet-300" : "text-white/25"}`}>
                      <span>{icon}</span>{label}
                    </div>
                  ))}
                </div>
                {/* Main content */}
                <div className="flex-1 space-y-4 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="h-2.5 w-28 bg-white/40 rounded mb-1" />
                      <div className="h-1.5 w-20 bg-white/15 rounded" />
                    </div>
                    <div className="h-7 w-28 bg-violet-500/30 border border-violet-500/30 rounded-xl" />
                  </div>
                  {/* Stat cards */}
                  <div className="grid grid-cols-4 gap-3">
                    {[["Rs. 48,500","Today's Revenue","↑ 12%","violet"],["24","New Orders","↑ 4","green"],["156","Customers","All time","blue"],["3","Low Stock","Items","orange"]].map(([v,l,sub,color]) => (
                      <div key={l} className="bg-white/4 border border-white/6 rounded-xl p-3">
                        <div className={`text-xs font-medium mb-1 text-${color}-400/60`}>{l}</div>
                        <div className="text-base font-bold text-white">{v}</div>
                        <div className="text-[10px] text-white/25 mt-0.5">{sub}</div>
                      </div>
                    ))}
                  </div>
                  {/* Chart placeholder */}
                  <div className="bg-white/4 border border-white/6 rounded-xl p-4 h-28 relative overflow-hidden">
                    <div className="text-xs text-white/25 mb-2">Sales this week</div>
                    <div className="flex items-end gap-2 h-14">
                      {[40,65,45,80,55,90,70].map((h,i) => (
                        <div key={i} className="flex-1 rounded-t-sm" style={{ height: `${h}%`, backgroundColor: `rgba(139,92,246,${0.3 + i * 0.05})` }} />
                      ))}
                    </div>
                  </div>
                  {/* Recent orders */}
                  <div className="bg-white/4 border border-white/6 rounded-xl overflow-hidden">
                    <div className="px-3 py-2 border-b border-white/5 text-xs font-semibold text-white/40">Recent Orders</div>
                    {[["#1042","Saman K.","Rs. 3,450","Completed"],["#1041","Nimal P.","Rs. 1,200","Processing"]].map(([ord,name,amt,status]) => (
                      <div key={ord} className="flex items-center gap-3 px-3 py-2 border-b border-white/5 last:border-0">
                        <span className="text-[10px] text-violet-400 font-mono w-12">{ord}</span>
                        <span className="text-[10px] text-white/50 flex-1">{name}</span>
                        <span className="text-[10px] font-semibold text-white">{amt}</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${status === "Completed" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>{status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust bar ─────────────────────────────────────── */}
      <section className="py-12 px-4 sm:px-6 border-y border-white/5">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-xs text-white/25 uppercase tracking-widest mb-8 font-semibold">
            Trusted by businesses across Sri Lanka
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-12">
            {["Retail Shops", "Grocery Stores", "Restaurants & Cafés", "Fashion Boutiques", "Electronics", "Pharmacies"].map(b => (
              <div key={b} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-violet-500/50" />
                <span className="text-sm text-white/35 font-medium">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3 Pillars ─────────────────────────────────────── */}
      <section id="features" className="py-28 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-bold uppercase tracking-widest text-violet-400 mb-3">Everything in one place</p>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">One platform. Zero compromises.</h2>
            <p className="text-white/50 text-lg max-w-2xl mx-auto">
              Stop juggling multiple apps. SwiftPOS puts your POS, online store, and business tools in one place — so you can focus on selling.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: "🖥️", color: "violet",
                title: "POS Terminal",
                desc: "A fast, intuitive point-of-sale that your staff will love. Works on any device, even offline.",
                features: ["Barcode scanner support", "Split payments", "Hold & recall orders", "Receipt printing", "Keyboard shortcuts"],
              },
              {
                icon: "🌐", color: "rose",
                title: "Online Storefront",
                desc: "Your shop gets a beautiful, mobile-first website with your own branding and domain.",
                features: ["5 premium themes", "Custom domain (myshop.lk)", "WhatsApp checkout", "Real-time inventory sync", "Category pages & search"],
              },
              {
                icon: "📊", color: "emerald",
                title: "Business Management",
                desc: "Everything else your business needs — inventory, invoices, reports, staff, and more.",
                features: ["Inventory tracking", "PDF invoices & quotes", "Sales reports", "Multi-staff & roles", "Loyalty & promotions"],
              },
            ].map(p => (
              <div key={p.title} className="bg-white/3 border border-white/8 hover:border-white/15 hover:bg-white/5 rounded-3xl p-8 transition-all group">
                <div className={`w-14 h-14 rounded-2xl bg-${p.color}-500/15 border border-${p.color}-500/20 flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform`}>
                  {p.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{p.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed mb-6">{p.desc}</p>
                <ul className="space-y-2.5">
                  {p.features.map(f => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-white/60">
                      <span className={`w-4 h-4 rounded-full bg-${p.color}-500/20 border border-${p.color}-500/30 flex items-center justify-center text-[10px] text-${p.color}-400 shrink-0`}>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── POS Deep Dive ─────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-violet-700/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-6xl mx-auto relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-3 py-1.5 text-xs font-semibold text-violet-300 mb-6">
                🖥️ POS Terminal
              </div>
              <h2 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
                The fastest checkout your customers have seen
              </h2>
              <p className="text-white/50 text-lg leading-relaxed mb-8">
                Built for speed. Scan barcodes, apply discounts, split payments, print receipts — all with keyboard shortcuts that make your cashier twice as fast.
              </p>
              <ul className="space-y-4 mb-10">
                {[
                  ["⚡", "Instant barcode scanning", "USB and Bluetooth scanners supported out of the box."],
                  ["💳", "Any payment method", "Cash, card, bank transfer, loyalty points — split across methods."],
                  ["🔌", "Works offline", "Keep selling when internet drops. Syncs automatically when back online."],
                  ["📋", "Hold & recall orders", "Put an order on hold while you serve the next customer."],
                  ["🧾", "Receipt customization", "Add your logo, custom footer, and WhatsApp link to every receipt."],
                ].map(([icon, title, desc]) => (
                  <li key={title} className="flex gap-4">
                    <span className="w-8 h-8 rounded-xl bg-violet-500/15 flex items-center justify-center text-base shrink-0 mt-0.5">{icon}</span>
                    <div>
                      <p className="font-semibold text-white text-sm">{title}</p>
                      <p className="text-white/45 text-sm mt-0.5">{desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <Link href="/register" className="inline-flex items-center gap-2 px-6 py-3.5 bg-violet-600 hover:bg-violet-500 rounded-2xl font-semibold text-sm transition-all">
                Try POS free → <span className="text-violet-300 text-xs">3 days, no card</span>
              </Link>
            </div>
            {/* POS mockup */}
            <div className="bg-gradient-to-b from-white/6 to-white/2 border border-white/10 rounded-3xl p-1.5">
              <div className="bg-[#0D0D17] rounded-2xl p-4 min-h-[420px]">
                <div className="grid grid-cols-5 gap-3 h-full">
                  {/* Product grid */}
                  <div className="col-span-3 grid grid-cols-2 gap-2.5">
                    {[["🧴","Shampoo","Rs. 450"],["🍫","Chocolate","Rs. 120"],["🥤","Juice","Rs. 180"],["📦","Rice 5kg","Rs. 1,200"],["🧼","Soap","Rs. 95"],["☕","Coffee","Rs. 350"]].map(([e,n,p]) => (
                      <div key={n} className="bg-white/5 border border-white/6 rounded-xl p-3 cursor-pointer hover:bg-white/8">
                        <span className="text-2xl">{e}</span>
                        <p className="text-xs text-white/60 mt-1 font-medium truncate">{n}</p>
                        <p className="text-xs font-bold text-violet-400">{p}</p>
                      </div>
                    ))}
                  </div>
                  {/* Cart panel */}
                  <div className="col-span-2 bg-white/4 border border-white/8 rounded-xl flex flex-col">
                    <div className="px-3 py-2.5 border-b border-white/8 text-xs font-bold text-white/50 uppercase tracking-wide">Cart (3)</div>
                    <div className="flex-1 p-2 space-y-2 overflow-hidden">
                      {[["Shampoo","×1","Rs. 450"],["Chocolate","×2","Rs. 240"],["Juice","×1","Rs. 180"]].map(([n,q,a]) => (
                        <div key={n} className="flex items-center gap-2 p-1.5 bg-white/5 rounded-lg">
                          <div className="flex-1 min-w-0">
                            <p className="text-[10px] text-white/70 truncate">{n}</p>
                            <p className="text-[9px] text-white/30">{q}</p>
                          </div>
                          <span className="text-[10px] font-bold text-violet-400 shrink-0">{a}</span>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 border-t border-white/8">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white/40">Subtotal</span><span className="text-white">Rs. 870</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold mt-2">
                        <span className="text-white/70">Total</span><span className="text-violet-400">Rs. 870</span>
                      </div>
                      <div className="mt-3 bg-violet-600 rounded-xl py-2.5 text-center text-xs font-bold text-white">
                        Charge →
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Storefront Deep Dive ──────────────────────────── */}
      <section id="storefront" className="py-24 px-4 sm:px-6 relative overflow-hidden" style={{ backgroundColor: "rgba(255,255,255,0.01)" }}>
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-rose-700/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-6xl mx-auto relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Storefront mockup */}
            <div className="order-2 lg:order-1 bg-gradient-to-b from-white/6 to-white/2 border border-white/10 rounded-3xl p-1.5">
              <div className="rounded-2xl overflow-hidden bg-[#fafaf9]">
                {/* Storefront preview */}
                <div className="h-10 bg-[#7C3AED] flex items-center px-4 gap-3">
                  <div className="w-6 h-6 rounded-xl bg-white/20 flex items-center justify-center text-xs font-bold text-white">S</div>
                  <span className="text-white text-sm font-semibold">Saman Stores</span>
                  <div className="ml-auto flex items-center gap-3 text-white/60 text-xs">
                    <span>Home</span><span>Shop</span><span>About</span>
                    <span className="bg-white/20 px-2 py-0.5 rounded-lg text-white">🛒 3</span>
                  </div>
                </div>
                <div className="p-4">
                  {/* Hero */}
                  <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-violet-600 to-indigo-700 p-6 mb-4 text-white">
                    <div className="text-[10px] bg-white/20 rounded-full px-2 py-0.5 w-fit mb-2">✦ Free delivery today</div>
                    <div className="text-lg font-bold mb-1">Premium Skincare</div>
                    <div className="text-xs text-white/70 mb-3">Natural ingredients, beautiful results</div>
                    <div className="bg-white text-violet-700 text-[10px] font-bold px-3 py-1.5 rounded-xl w-fit">Shop Now →</div>
                  </div>
                  {/* Products grid */}
                  <div className="grid grid-cols-3 gap-2">
                    {[["🧴","Serum","Rs. 1,850"],["🧼","Face Wash","Rs. 680"],["💄","Lip Balm","Rs. 420"]].map(([e,n,p]) => (
                      <div key={n} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="aspect-square bg-gradient-to-br from-violet-50 to-indigo-50 flex items-center justify-center text-3xl">{e}</div>
                        <div className="p-2">
                          <div className="text-[10px] font-semibold text-gray-700 truncate">{n}</div>
                          <div className="text-[10px] font-bold text-violet-600">{p}</div>
                          <div className="mt-1 bg-violet-600 text-white text-[9px] font-bold py-1 rounded-lg text-center">Add to cart</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            {/* Content */}
            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 rounded-full px-3 py-1.5 text-xs font-semibold text-rose-300 mb-6">
                🌐 Online Storefront
              </div>
              <h2 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
                Your shop deserves a beautiful website
              </h2>
              <p className="text-white/50 text-lg leading-relaxed mb-8">
                Every SwiftPOS account includes a fully-featured online store — live in minutes, not weeks. Pick from 5 stunning themes and customize everything from the admin panel.
              </p>
              <ul className="space-y-4 mb-10">
                {[
                  ["🎨", "5 premium themes", "Breeze, Luxe, Fresh, Bold, Bistro — each with a completely different layout."],
                  ["🌍", "Custom domain", "Point myshop.lk at your store. Free SSL, zero setup fee."],
                  ["💬", "WhatsApp checkout", "Customers complete orders on WhatsApp — no complex payment setup needed."],
                  ["🔄", "Inventory sync", "Stock levels update in real-time between your POS and online store."],
                  ["📱", "Mobile-first", "85% of Sri Lankan shoppers browse on mobile. Your store is optimized for them."],
                ].map(([icon, title, desc]) => (
                  <li key={title} className="flex gap-4">
                    <span className="w-8 h-8 rounded-xl bg-rose-500/15 flex items-center justify-center text-base shrink-0 mt-0.5">{icon}</span>
                    <div>
                      <p className="font-semibold text-white text-sm">{title}</p>
                      <p className="text-white/45 text-sm mt-0.5">{desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <Link href="/register" className="inline-flex items-center gap-2 px-6 py-3.5 bg-rose-600 hover:bg-rose-500 rounded-2xl font-semibold text-sm transition-all">
                Launch your store →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Full Feature Grid ──────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-sm font-bold uppercase tracking-widest text-violet-400 mb-3">Built for real businesses</p>
            <h2 className="text-4xl font-bold">Every feature you actually need</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map(f => (
              <div key={f.title} className="group bg-white/[0.025] hover:bg-white/[0.05] border border-white/[0.07] hover:border-white/[0.14] rounded-2xl p-6 transition-all">
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="font-semibold text-white mb-2 text-sm">{f.title}</h3>
                <p className="text-sm text-white/45 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6 relative overflow-hidden" style={{ background: "linear-gradient(180deg, transparent, rgba(139,92,246,0.05), transparent)" }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-bold uppercase tracking-widest text-violet-400 mb-3">Simple setup</p>
            <h2 className="text-4xl font-bold">Up and running in under 10 minutes</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-10 left-1/3 right-1/3 h-px bg-gradient-to-r from-violet-500/30 to-violet-500/30 via-violet-500/60" />
            {[
              { step: "01", icon: "✍️", title: "Create your account", desc: "Sign up with your shop name, email, and phone number. No credit card. No installation. 2 minutes." },
              { step: "02", icon: "📦", title: "Add your products", desc: "Import from Excel or add manually. Set prices, categories, images, and stock levels. 5–10 minutes." },
              { step: "03", icon: "🚀", title: "Start selling", desc: "Open the POS on any device and start taking orders. Your online store is live at the same time." },
            ].map(s => (
              <div key={s.step} className="relative text-center">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-600/20 to-indigo-600/20 border border-violet-500/30 flex items-center justify-center text-4xl mx-auto mb-6 relative z-10">
                  {s.icon}
                </div>
                <div className="text-xs font-bold text-violet-500/60 uppercase tracking-widest mb-2">Step {s.step}</div>
                <h3 className="font-bold text-white text-lg mb-3">{s.title}</h3>
                <p className="text-white/45 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ──────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-sm font-bold uppercase tracking-widest text-violet-400 mb-3">Real results</p>
            <h2 className="text-4xl font-bold">What shop owners are saying</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="bg-white/3 border border-white/8 rounded-2xl p-7 flex flex-col gap-5">
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map(i => <span key={i} className="text-yellow-400 text-sm">★</span>)}
                </div>
                <p className="text-white/70 text-sm leading-relaxed flex-1">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center font-bold text-sm">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{t.name}</p>
                    <p className="text-white/35 text-xs">{t.business} · {t.city}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────────── */}
      <section id="pricing" className="py-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-sm font-bold uppercase tracking-widest text-indigo-400 mb-3">Simple pricing</p>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Pay as you grow</h2>
            <p className="text-white/50 max-w-xl mx-auto">All plans include the online storefront, POS terminal, and inventory management. No hidden fees.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {PLANS.map(plan => (
              <div key={plan.name} className={`relative rounded-3xl p-7 flex flex-col ${plan.featured
                ? "bg-gradient-to-b from-violet-600 to-indigo-700 border border-violet-500/50 shadow-2xl shadow-violet-500/20 scale-[1.02]"
                : "bg-white/4 border border-white/8"
              }`}>
                {plan.featured && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-yellow-400 to-amber-400 text-[#0A0A0F] text-xs font-bold px-4 py-1.5 rounded-full shadow-lg">
                    ⭐ Most Popular
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="font-bold text-xl mb-1">{plan.name}</h3>
                  <p className="text-white/50 text-sm mb-4">{plan.tagline}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    {plan.price !== "Free" && <span className="text-white/40 text-sm">/month</span>}
                  </div>
                  {plan.note && <p className="text-xs text-white/40 mt-1">{plan.note}</p>}
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map(f => (
                    <li key={f} className={`text-sm flex items-start gap-2.5 ${plan.featured ? "text-white/80" : "text-white/60"}`}>
                      <span className={`text-sm shrink-0 mt-0.5 ${plan.featured ? "text-white" : "text-green-400"}`}>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href={plan.name === "Enterprise" ? "/contact" : "/register"}
                  className={`block w-full py-3 rounded-2xl text-sm font-bold text-center transition-all hover:scale-[1.02] ${plan.featured
                    ? "bg-white text-indigo-700 hover:bg-white/95"
                    : "bg-white/10 hover:bg-white/15"
                  }`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-white/30">
            All prices in LKR · Month-to-month · Cancel anytime · Bank transfer payment accepted
          </p>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────── */}
      <section id="faq" className="py-24 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-sm font-bold uppercase tracking-widest text-violet-400 mb-3">Got questions?</p>
            <h2 className="text-4xl font-bold">Frequently asked</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <details key={i} className="group bg-white/3 border border-white/8 hover:border-white/12 rounded-2xl p-6 cursor-pointer transition-all open:bg-white/5 open:border-white/12">
                <summary className="font-semibold text-white text-sm sm:text-base list-none flex items-start justify-between gap-4">
                  <span>{faq.q}</span>
                  <span className="text-white/30 group-open:rotate-45 transition-transform shrink-0 text-2xl leading-none mt-0.5">+</span>
                </summary>
                <p className="mt-4 text-white/55 text-sm leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
          <div className="text-center mt-8">
            <p className="text-white/40 text-sm">Still have questions?{" "}
              <a href={`https://wa.me/${WA}?text=Hi! I have a question about SwiftPOS.`}
                target="_blank" rel="noopener noreferrer"
                className="text-violet-400 hover:text-violet-300 font-semibold transition-colors">
                WhatsApp us →
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* ── Final CTA ─────────────────────────────────────── */}
      <section className="py-28 px-4 sm:px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-violet-700/20 rounded-full blur-[100px]" />
        </div>
        <div className="relative max-w-3xl mx-auto">
          <div className="text-5xl mb-6">🚀</div>
          <h2 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Ready to modernize<br />your shop?
          </h2>
          <p className="text-white/50 text-xl mb-10 max-w-xl mx-auto leading-relaxed">
            Join hundreds of Sri Lankan businesses already using SwiftPOS. Start free — no credit card, no installation, no commitment.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register"
              className="w-full sm:w-auto px-10 py-5 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl font-bold text-lg hover:from-violet-500 hover:to-indigo-500 transition-all shadow-2xl shadow-violet-500/30 hover:scale-[1.02]">
              Start your free trial →
            </Link>
            <a href={`https://wa.me/${WA}?text=Hi! I'm interested in SwiftPOS for my shop.`}
              target="_blank" rel="noopener noreferrer"
              className="w-full sm:w-auto px-10 py-5 bg-[#25D366]/15 border border-[#25D366]/30 rounded-2xl font-bold text-lg text-[#25D366] hover:bg-[#25D366]/25 transition-all flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Talk to us on WhatsApp
            </a>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}

// ── Data ─────────────────────────────────────────────────────────────────────

const FEATURES = [
  { icon: "🖥️", title: "Full-featured POS terminal", description: "Fast checkout with barcode scanning, split payments, held orders, keyboard shortcuts, and receipt printing." },
  { icon: "📦", title: "Inventory management", description: "Track stock in real-time. Set reorder alerts. Manage variants, batches, and expiry dates." },
  { icon: "📄", title: "Invoices & quotations", description: "Generate branded PDF invoices and quotes in seconds. Email directly or download." },
  { icon: "🌐", title: "Online storefront", description: "5 premium themes, custom domain support, WhatsApp checkout, and mobile-first design." },
  { icon: "💬", title: "WhatsApp ordering", description: "Customers send orders on WhatsApp. Orders land directly in your dashboard, synced to inventory." },
  { icon: "📊", title: "Reports & analytics", description: "Daily sales, top products, cashier performance, profit reports, and financial summaries." },
  { icon: "👥", title: "Multi-staff & roles", description: "Invite your team with custom roles. Track sales and activity per staff member." },
  { icon: "💳", title: "Loyalty & rewards", description: "Built-in loyalty points system. Reward repeat customers automatically." },
  { icon: "🏷️", title: "Coupons & promotions", description: "Create discount codes, buy-one-get-one deals, and time-limited promotions." },
  { icon: "📱", title: "Works on any device", description: "Mobile-first PWA. Runs on phones, tablets, and laptops. Installs like an app." },
  { icon: "🔌", title: "Offline mode", description: "Keep your POS running when the internet drops. Data syncs automatically when reconnected." },
  { icon: "🧾", title: "Barcode label printing", description: "Print product barcode labels directly from your product catalog." },
];

const PLANS = [
  {
    name: "Starter",
    tagline: "Perfect for small shops",
    price: "Rs. 2,490",
    note: "Billed monthly",
    features: [
      "500 products",
      "5 staff accounts",
      "1 location",
      "POS terminal",
      "Inventory management",
      "Invoices & quotations",
      "Online storefront (subdomain)",
      "WhatsApp ordering",
      "Email support",
    ],
    cta: "Start free trial",
    featured: false,
  },
  {
    name: "Pro",
    tagline: "For growing businesses",
    price: "Rs. 3,999",
    note: "Billed monthly",
    features: [
      "5,000 products",
      "20 staff accounts",
      "3 locations",
      "Everything in Starter",
      "Custom domain (myshop.lk)",
      "PayHere card payments",
      "Loyalty program",
      "Coupons & promotions",
      "Purchase orders",
      "Priority WhatsApp support",
    ],
    cta: "Start free trial",
    featured: true,
  },
  {
    name: "Enterprise",
    tagline: "For large operations",
    price: "Rs. 9,999",
    note: "Billed monthly",
    features: [
      "Unlimited products & staff",
      "10 locations",
      "Everything in Pro",
      "API access",
      "White-label storefront",
      "Dedicated account manager",
      "Custom integrations",
      "SLA-backed uptime",
      "On-site setup assistance",
    ],
    cta: "Contact us →",
    featured: false,
  },
];

const TESTIMONIALS = [
  {
    name: "Kamal Perera",
    business: "Kamal Supermart",
    city: "Colombo 7",
    quote: "We switched from a Rs. 40,000 Windows POS to SwiftPOS and haven't looked back. The online store feature alone brings us 15–20 orders a day on WhatsApp. Setup was done in one afternoon.",
  },
  {
    name: "Dilani Fernando",
    business: "Dilani Fashion Boutique",
    city: "Kandy",
    quote: "I was worried about my staff learning a new system but they got used to it in a day. The inventory alerts are brilliant — I never run out of stock on my best sellers anymore.",
  },
  {
    name: "Ravindra Silva",
    business: "Silva Electronics",
    city: "Galle",
    quote: "The invoice and quotation feature is exactly what I needed. My customers can receive a professional PDF quote via email in under a minute. It's made us look much more professional.",
  },
];

const FAQS = [
  {
    q: "How does the 3-day free trial work?",
    a: "Sign up in under 2 minutes with your shop name, email, and password. You get full access to every feature — POS, inventory, storefront, invoicing — for 3 days with no credit card required. If you need more time, WhatsApp us and we'll extend it.",
  },
  {
    q: "How do I pay? Do you accept cards?",
    a: "We currently accept bank transfer (Sampath Bank / Commercial Bank). After transfer, WhatsApp us your receipt and we activate your plan within a few hours. Card payments via PayHere are coming soon.",
  },
  {
    q: "Can I use my own domain like myshop.lk?",
    a: "Yes, on the Pro and Enterprise plans. In Settings → Storefront, enter your domain and add a CNAME record pointing to swiftpos.lk. We handle SSL automatically. Your customers will see only your domain — no SwiftPOS branding.",
  },
  {
    q: "Does SwiftPOS work offline?",
    a: "Yes. The POS terminal continues working when the internet drops. All transactions are stored locally and sync automatically when connectivity is restored. You'll never lose a sale because of a power cut or router issue.",
  },
  {
    q: "What POS hardware is compatible?",
    a: "Any USB thermal receipt printer (80mm), USB or Bluetooth barcode scanner, and standard cash drawer. We sell compatible hardware bundles — see the Hardware page for complete kits with delivery across Sri Lanka.",
  },
  {
    q: "Can my customers pay by card on the online store?",
    a: "Yes. On the Pro plan and above, PayHere card payment integration is included. Customers can pay by Visa, Mastercard, or bank card directly on your storefront. COD and WhatsApp ordering are available on all plans.",
  },
  {
    q: "How many devices can I use at once?",
    a: "SwiftPOS runs on any browser — you can have multiple cashier stations open simultaneously on the Starter plan (5 staff accounts). The Pro plan supports 20, and Enterprise is unlimited.",
  },
  {
    q: "Can I import my existing products?",
    a: "Yes. We support Excel/CSV import from the Products page. Map your columns to ours and import thousands of products in minutes. We can also help you migrate from another system — just WhatsApp us.",
  },
  {
    q: "What happens when my trial expires?",
    a: "You can view your data, but processing new sales will be locked. WhatsApp us to extend your free trial anytime, or choose a plan and bank transfer to reactivate immediately.",
  },
  {
    q: "Is my data safe?",
    a: "All data is stored on Supabase (PostgreSQL hosted on AWS) with daily automatic backups. Your data is completely isolated from every other shop — row-level security ensures no cross-tenant data leaks.",
  },
];
