
import { Lock as UiLock, Zap as UiZap, Undo2 as UiUndo2, Star as UiStar, Truck as UiTruck, RefreshCw as UiRefreshCw, Tag as UiTag, Trophy as UiTrophy, MessageCircle as UiMessageCircle, Mailbox as UiMailbox, ShoppingBag as UiShoppingBag } from "lucide-react";
import Link from "next/link";
import StorefrontProductCard from "@/components/storefront/ProductCard";

export default function BreezeHome({ shop, slug, featured, categories, latest, ts = {} }) {
  const heroHeading    = ts?.hero?.heading    || shop.name;
  const heroSub        = ts?.hero?.subheading || shop.description;
  const ctaLabel       = ts?.hero?.cta_label  || "Shop All Products";
  const heroBgImg      = ts?.hero?.bg_image_url;
  const showFeatured   = ts?.sections?.show_featured   !== false;
  const showCategories = ts?.sections?.show_categories !== false;
  const showNewArr     = ts?.sections?.show_new_arrivals !== false;

  const heroStyle = heroBgImg
    ? { backgroundImage: `url(${heroBgImg})`, backgroundSize: "cover", backgroundPosition: "center" }
    : { background: "var(--sf-hero-bg)" };
  const heroTextColor  = heroBgImg ? "#ffffff" : "var(--sf-text)";
  const heroMutedColor = heroBgImg ? "rgba(255,255,255,0.82)" : "var(--sf-text-muted)";

  const onSaleProducts = latest?.filter(p => p.compare_at_price > p.selling_price) ?? [];

  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden" style={heroStyle}>
        {heroBgImg && <div className="absolute inset-0 bg-black/50" />}
        {!heroBgImg && (
          <>
            <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-20 blur-3xl pointer-events-none"
              style={{ backgroundColor: "var(--sf-primary)" }} />
            <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full opacity-15 blur-3xl pointer-events-none"
              style={{ backgroundColor: "var(--sf-accent)" }} />
          </>
        )}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-36">
          <div className="max-w-2xl">
            {shop.storefront_tagline && (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold mb-6"
                style={{ backgroundColor: heroBgImg ? "rgba(255,255,255,0.2)" : "var(--sf-primary-light)", color: heroBgImg ? "#fff" : "var(--sf-primary)" }}>
                ✦ {shop.storefront_tagline}
              </div>
            )}
            <h1 className="text-5xl md:text-7xl font-bold leading-[1.05] tracking-tight mb-6"
              style={{ color: heroTextColor }}>
              {heroHeading}
            </h1>
            {heroSub && (
              <p className="text-lg leading-relaxed mb-10 max-w-lg" style={{ color: heroMutedColor }}>
                {heroSub}
              </p>
            )}
            <div className="flex flex-wrap gap-3 mb-12">
              <Link href={`/store/${slug}/products`}
                className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl font-semibold text-sm transition-all hover:scale-105 hover:shadow-xl"
                style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)", boxShadow: "0 4px 24px color-mix(in srgb, var(--sf-primary) 35%, transparent)" }}>
                {ctaLabel}
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              {shop.whatsapp && (
                <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}`}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl font-semibold text-sm border-2 transition-all hover:scale-105"
                  style={{ borderColor: heroBgImg ? "rgba(255,255,255,0.4)" : "var(--sf-border)", color: heroTextColor, backgroundColor: heroBgImg ? "rgba(255,255,255,0.1)" : "var(--sf-bg-card)" }}>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  WhatsApp
                </a>
              )}
            </div>

            {/* Hero trust row */}
            <div className="flex flex-wrap items-center gap-5">
              {[
                { icon: <UiLock aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, text: "Secure Checkout" },
                { icon: <UiZap aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, text: "Fast Delivery" },
                { icon: <UiUndo2 aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, text: "Easy Returns" },
                { icon: <UiStar aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, text: "Top Rated" },
              ].map(b => (
                <div key={b.text} className="flex items-center gap-1.5">
                  <span className="text-sm">{b.icon}</span>
                  <span className="text-xs font-medium" style={{ color: heroMutedColor }}>{b.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust strip ── */}
      <section style={{ backgroundColor: "var(--sf-bg-soft)", borderBottom: "1px solid var(--sf-border)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0" style={{ divideColor: "var(--sf-border)" }}>
            {[
              { icon: <UiTruck aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Free Delivery", sub: "On all orders" },
              { icon: <UiLock aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Secure Payment", sub: "100% protected" },
              { icon: <UiRefreshCw aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Easy Returns", sub: "Hassle-free" },
              { icon: <UiStar aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Quality Guaranteed", sub: "Or your money back" },
            ].map(b => (
              <div key={b.title} className="flex items-center gap-3 py-5 px-6">
                <span className="text-2xl shrink-0">{b.icon}</span>
                <div>
                  <p className="text-sm font-bold" style={{ color: "var(--sf-text)" }}>{b.title}</p>
                  <p className="text-xs" style={{ color: "var(--sf-text-muted)" }}>{b.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      {showCategories && categories?.length > 0 && (
        <section className="py-16 px-4 sm:px-6" style={{ backgroundColor: "var(--sf-bg)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "var(--sf-primary)" }}>Explore</p>
                <h2 className="text-2xl md:text-3xl font-bold" style={{ color: "var(--sf-text)" }}>Browse by Category</h2>
              </div>
              <Link href={`/store/${slug}/products`} className="text-sm font-semibold hover:opacity-70 transition-opacity flex items-center gap-1"
                style={{ color: "var(--sf-primary)" }}>View all <span>→</span></Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-8 gap-3">
              {categories.map((cat) => (
                <Link key={cat.id} href={`/store/${slug}/category/${cat.slug}`}
                  className="group flex flex-col items-center gap-2.5 p-4 rounded-2xl border text-center transition-all hover:shadow-lg hover:-translate-y-0.5"
                  style={{ backgroundColor: "var(--sf-bg-card)", borderColor: "var(--sf-border)" }}>
                  <div className="w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center text-2xl transition-transform group-hover:scale-110"
                    style={{ backgroundColor: "var(--sf-primary-light)" }}>
                    {cat.image_url
                      ? <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" />
                      : <UiTag aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>}
                  </div>
                  <span className="text-xs font-semibold leading-tight" style={{ color: "var(--sf-text)" }}>{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Featured ── */}
      {showFeatured && featured?.length > 0 && (
        <section className="py-16 px-4 sm:px-6" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "var(--sf-primary)" }}>✦ Handpicked</p>
                <h2 className="text-2xl md:text-3xl font-bold" style={{ color: "var(--sf-text)" }}>Featured Products</h2>
              </div>
              <Link href={`/store/${slug}/products`} className="text-sm font-semibold hover:opacity-70 transition-opacity flex items-center gap-1"
                style={{ color: "var(--sf-primary)" }}>View all <span>→</span></Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {featured.map((p) => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── On Sale ── */}
      {onSaleProducts.length > 0 && (
        <section className="py-16 px-4 sm:px-6" style={{ backgroundColor: "var(--sf-bg)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="px-3 py-1 rounded-full text-sm font-bold text-white bg-red-500">SALE</div>
                <h2 className="text-2xl md:text-3xl font-bold" style={{ color: "var(--sf-text)" }}>Deals & Discounts</h2>
              </div>
              <Link href={`/store/${slug}/products`} className="text-sm font-semibold hover:opacity-70 transition-opacity flex items-center gap-1"
                style={{ color: "var(--sf-primary)" }}>Shop all <span>→</span></Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {onSaleProducts.slice(0, 4).map((p) => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── New Arrivals ── */}
      {showNewArr && latest?.length > 0 && (
        <section className="py-16 px-4 sm:px-6" style={{ backgroundColor: onSaleProducts.length > 0 ? "var(--sf-bg-soft)" : "var(--sf-bg)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "var(--sf-primary)" }}>Just In</p>
                <h2 className="text-2xl md:text-3xl font-bold" style={{ color: "var(--sf-text)" }}>New Arrivals</h2>
              </div>
              <Link href={`/store/${slug}/products`} className="text-sm font-semibold hover:opacity-70 transition-opacity flex items-center gap-1"
                style={{ color: "var(--sf-primary)" }}>View all <span>→</span></Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {latest.slice(0, 8).map((p) => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Why Shop With Us ── */}
      <section className="py-20 px-4 sm:px-6" style={{ backgroundColor: "var(--sf-bg-soft)", borderTop: "1px solid var(--sf-border)" }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "var(--sf-primary)" }}>Why Choose Us</p>
            <h2 className="text-3xl md:text-4xl font-bold" style={{ color: "var(--sf-text)" }}>Shop with confidence</h2>
            <p className="mt-3 max-w-xl mx-auto" style={{ color: "var(--sf-text-muted)" }}>
              We're committed to giving you the best shopping experience.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: <UiTrophy aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Premium Quality",
                body: "Every product is carefully selected and quality-checked before it reaches you.",
              },
              {
                icon: <UiZap aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Fast Shipping",
                body: "We process orders quickly so your purchases arrive when you need them.",
              },
              {
                icon: <UiMessageCircle aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Friendly Support",
                body: "Got a question? We're always available on WhatsApp to help you out.",
              },
              {
                icon: <UiLock aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Safe & Secure",
                body: "Your payments and personal data are always protected with us.",
              },
            ].map(f => (
              <div key={f.title} className="rounded-2xl p-6 flex flex-col gap-4"
                style={{ backgroundColor: "var(--sf-bg-card)", border: "1px solid var(--sf-border)" }}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                  style={{ backgroundColor: "var(--sf-primary-light)" }}>
                  {f.icon}
                </div>
                <div>
                  <h3 className="font-bold mb-1.5" style={{ color: "var(--sf-text)" }}>{f.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--sf-text-muted)" }}>{f.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── About snippet on homepage ── */}
      {ts?.about?.enabled && ts?.about?.body && (
        <section className="py-20 px-4 sm:px-6" style={{ backgroundColor: "var(--sf-bg)" }}>
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {ts.about.image_url && (
              <div className="rounded-3xl overflow-hidden aspect-[4/3]">
                <img src={ts.about.image_url} alt="About us" className="w-full h-full object-cover" />
              </div>
            )}
            <div className={ts.about.image_url ? "" : "md:col-span-2 max-w-2xl"}>
              <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "var(--sf-primary)" }}>Our Story</p>
              <h2 className="text-3xl font-bold mb-4" style={{ color: "var(--sf-text)" }}>{ts.about.title || "About Us"}</h2>
              <p className="leading-relaxed whitespace-pre-line" style={{ color: "var(--sf-text-muted)" }}>{ts.about.body}</p>
              <Link href={`/store/${slug}/about`}
                className="inline-flex items-center gap-2 mt-6 text-sm font-semibold"
                style={{ color: "var(--sf-primary)" }}>
                Learn more →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── Newsletter CTA ── */}
      <section className="py-20 px-4 sm:px-6" style={{ background: "linear-gradient(135deg, var(--sf-primary) 0%, color-mix(in srgb, var(--sf-primary) 70%, var(--sf-accent)) 100%)" }}>
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-4xl mb-4"><UiMailbox aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></p>
          <h2 className="text-3xl font-bold text-white mb-3">Stay in the loop</h2>
          <p className="text-white/80 mb-8">Get notified about new arrivals, exclusive deals, and more. Message us on WhatsApp to stay connected!</p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            {shop.whatsapp ? (
              <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}?text=Hi! I'd like to stay updated with your latest products and offers.`}
                target="_blank" rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-semibold text-sm transition-all hover:scale-105"
                style={{ backgroundColor: "#25D366", color: "white" }}>
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Chat on WhatsApp
              </a>
            ) : (
              <Link href={`/store/${slug}/products`}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-semibold text-sm bg-white transition-all hover:scale-105"
                style={{ color: "var(--sf-primary)" }}>
                Browse All Products →
              </Link>
            )}
          </div>
        </div>
      </section>

      {!featured?.length && !latest?.length && (
        <section className="py-32 text-center" style={{ backgroundColor: "var(--sf-bg)" }}>
          <div className="text-5xl mb-4"><UiShoppingBag aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
          <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--sf-text)" }}>Coming soon</h2>
          <p style={{ color: "var(--sf-text-muted)" }}>Products are being added. Check back soon!</p>
        </section>
      )}
    </div>
  );
}
