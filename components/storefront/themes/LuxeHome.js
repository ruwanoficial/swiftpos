
import { Tag as UiTag } from "lucide-react";
import Link from "next/link";
import StorefrontProductCard from "@/components/storefront/ProductCard";

export default function LuxeHome({ shop, slug, featured, categories, latest, ts = {} }) {
  const heroHeading    = ts?.hero?.heading    || shop.name;
  const heroSub        = ts?.hero?.subheading || shop.description;
  const ctaLabel       = ts?.hero?.cta_label  || "Explore Collection";
  const heroBgImg      = ts?.hero?.bg_image_url;
  const showFeatured   = ts?.sections?.show_featured   !== false;
  const showCategories = ts?.sections?.show_categories !== false;
  const showNewArr     = ts?.sections?.show_new_arrivals !== false;
  const onSaleProducts = latest?.filter(p => p.compare_at_price > p.selling_price) ?? [];

  return (
    <div style={{ fontFamily: "var(--sf-font)" }}>

      {/* ── Hero — editorial full-width ── */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden"
        style={heroBgImg
          ? { backgroundImage: `url(${heroBgImg})`, backgroundSize: "cover", backgroundPosition: "center" }
          : { background: "var(--sf-hero-bg)" }}>
        {heroBgImg && <div className="absolute inset-0 bg-black/60" />}
        <div className="absolute left-12 top-0 bottom-0 w-px opacity-20" style={{ backgroundColor: "var(--sf-primary)" }} />

        <div className="relative max-w-7xl mx-auto px-8 sm:px-12 py-24 w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            {shop.storefront_tagline && (
              <p className="text-xs tracking-[0.4em] uppercase mb-8 font-light" style={{ color: "var(--sf-primary)" }}>
                {shop.storefront_tagline}
              </p>
            )}
            <h1 className="text-6xl md:text-8xl font-light leading-[1.0] tracking-tight mb-8"
              style={{ color: heroBgImg ? "#fff" : "var(--sf-text)" }}>
              {heroHeading}
            </h1>
            {heroSub && (
              <p className="text-base font-light leading-relaxed mb-10 max-w-md"
                style={{ color: heroBgImg ? "rgba(255,255,255,0.75)" : "var(--sf-text-muted)" }}>
                {heroSub}
              </p>
            )}
            <div className="flex items-center gap-6">
              <Link href={`/store/${slug}/products`}
                className="inline-flex items-center gap-3 text-sm tracking-widest uppercase font-medium transition-opacity hover:opacity-70"
                style={{ color: "var(--sf-primary)", borderBottom: "1px solid var(--sf-primary)", paddingBottom: "4px" }}>
                {ctaLabel}
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Right side — hero product image or brand mark */}
          {!heroBgImg && (
            featured?.[0]?.product_images?.[0]?.url ? (
              <div className="relative hidden lg:block">
                <div className="aspect-[3/4] overflow-hidden" style={{ borderRadius: "var(--sf-radius)" }}>
                  <img src={featured[0].product_images[0].url} alt={featured[0].name}
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" />
                </div>
                <div className="absolute -bottom-4 -left-4 px-6 py-4"
                  style={{ backgroundColor: "var(--sf-bg-card)", border: "1px solid var(--sf-border)" }}>
                  <p className="text-xs tracking-widest uppercase mb-1" style={{ color: "var(--sf-text-muted)" }}>Featured</p>
                  <p className="font-light text-sm" style={{ color: "var(--sf-text)" }}>{featured[0].name}</p>
                  {shop.storefront_show_prices !== false && (
                    <p className="text-xs mt-1" style={{ color: "var(--sf-primary)" }}>
                      Rs. {Number(featured[0].selling_price).toLocaleString("en-LK")}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="hidden lg:flex items-center justify-center">
                <div className="w-64 h-64 flex items-center justify-center text-8xl font-light"
                  style={{ border: "1px solid var(--sf-border)", color: "var(--sf-text-muted)" }}>
                  {shop.name[0]}
                </div>
              </div>
            )
          )}
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
          <p className="text-xs tracking-widest uppercase" style={{ color: "var(--sf-text-muted)" }}>Scroll</p>
          <div className="w-px h-12 animate-pulse" style={{ backgroundColor: "var(--sf-text-muted)" }} />
        </div>
      </section>

      {/* ── Trust strip ── */}
      <section style={{ borderBottom: "1px solid var(--sf-border)" }}>
        <div className="max-w-7xl mx-auto px-8 sm:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0" style={{ divideColor: "var(--sf-border)" }}>
            {[
              { label: "Curated Selection", sub: "Every item hand-picked" },
              { label: "Secure Payments", sub: "Encrypted & protected" },
              { label: "Discreet Packaging", sub: "Premium unboxing" },
              { label: "Concierge Support", sub: "Always here for you" },
            ].map(b => (
              <div key={b.label} className="py-5 px-6">
                <p className="text-xs tracking-widest uppercase mb-0.5" style={{ color: "var(--sf-primary)" }}>{b.label}</p>
                <p className="text-xs font-light" style={{ color: "var(--sf-text-muted)" }}>{b.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories — full-bleed image grid ── */}
      {showCategories && categories?.length > 0 && (
        <section className="py-24 px-8 sm:px-12" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-12">
              <div>
                <p className="text-xs tracking-[0.4em] uppercase mb-2" style={{ color: "var(--sf-primary)" }}>Curated</p>
                <h2 className="text-3xl font-light" style={{ color: "var(--sf-text)" }}>Collections</h2>
              </div>
              <Link href={`/store/${slug}/products`}
                className="text-xs tracking-widest uppercase transition-opacity hover:opacity-60"
                style={{ color: "var(--sf-text-muted)", borderBottom: "1px solid currentColor", paddingBottom: "2px" }}>
                All Products
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.map(cat => (
                <Link key={cat.id} href={`/store/${slug}/category/${cat.slug}`}
                  className="group relative aspect-square overflow-hidden"
                  style={{ backgroundColor: "var(--sf-bg-card)" }}>
                  {cat.image_url
                    ? <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    : <div className="w-full h-full flex items-center justify-center text-4xl" style={{ backgroundColor: "var(--sf-bg-card)" }}><UiTag aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
                  }
                  <div className="absolute inset-0 flex items-end p-5"
                    style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)" }}>
                    <p className="text-white text-sm font-light tracking-wider uppercase">{cat.name}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Featured ── */}
      {showFeatured && featured?.length > 0 && (
        <section className="py-24 px-8 sm:px-12" style={{ backgroundColor: "var(--sf-bg)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-12">
              <div>
                <p className="text-xs tracking-[0.4em] uppercase mb-2" style={{ color: "var(--sf-primary)" }}>Selected</p>
                <h2 className="text-3xl font-light" style={{ color: "var(--sf-text)" }}>Featured</h2>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map(p => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── About snippet ── */}
      {ts?.about?.enabled && ts?.about?.body && (
        <section className="py-24 px-8 sm:px-12" style={{ backgroundColor: "var(--sf-bg-soft)", borderTop: "1px solid var(--sf-border)" }}>
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {ts.about.image_url && (
              <div className="aspect-[4/3] overflow-hidden" style={{ borderRadius: "var(--sf-radius)" }}>
                <img src={ts.about.image_url} alt="About" className="w-full h-full object-cover" />
              </div>
            )}
            <div>
              <p className="text-xs tracking-[0.4em] uppercase mb-4" style={{ color: "var(--sf-primary)" }}>Our Story</p>
              <h2 className="text-4xl font-light mb-6" style={{ color: "var(--sf-text)" }}>{ts.about.title || "About Us"}</h2>
              <p className="font-light leading-relaxed whitespace-pre-line" style={{ color: "var(--sf-text-muted)" }}>{ts.about.body}</p>
              <Link href={`/store/${slug}/about`}
                className="inline-block mt-8 text-xs tracking-widest uppercase"
                style={{ color: "var(--sf-primary)", borderBottom: "1px solid var(--sf-primary)", paddingBottom: "2px" }}>
                Read More →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── New Arrivals ── */}
      {showNewArr && latest?.length > 0 && (
        <section className="py-24 px-8 sm:px-12" style={{ backgroundColor: "var(--sf-bg-soft)", borderTop: "1px solid var(--sf-border)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="mb-12">
              <p className="text-xs tracking-[0.4em] uppercase mb-2" style={{ color: "var(--sf-primary)" }}>Latest</p>
              <h2 className="text-3xl font-light" style={{ color: "var(--sf-text)" }}>New Arrivals</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {latest.slice(0, 8).map(p => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
            </div>
            <div className="mt-12 text-center">
              <Link href={`/store/${slug}/products`}
                className="inline-block px-12 py-4 text-xs tracking-widest uppercase transition-all hover:opacity-70"
                style={{ border: "1px solid var(--sf-primary)", color: "var(--sf-primary)" }}>
                View All Products
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── On Sale ── */}
      {onSaleProducts.length > 0 && (
        <section className="py-24 px-8 sm:px-12" style={{ backgroundColor: "var(--sf-bg)", borderTop: "1px solid var(--sf-border)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-12">
              <div>
                <p className="text-xs tracking-[0.4em] uppercase mb-2" style={{ color: "var(--sf-primary)" }}>Limited Time</p>
                <h2 className="text-3xl font-light" style={{ color: "var(--sf-text)" }}>Special Offers</h2>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {onSaleProducts.slice(0, 4).map(p => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Newsletter / CTA ── */}
      <section className="py-24 px-8 sm:px-12" style={{ backgroundColor: "var(--sf-bg-soft)", borderTop: "1px solid var(--sf-border)" }}>
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs tracking-[0.4em] uppercase mb-4" style={{ color: "var(--sf-primary)" }}>Stay Connected</p>
          <h2 className="text-4xl font-light mb-4" style={{ color: "var(--sf-text)" }}>Exclusive access awaits</h2>
          <p className="font-light mb-10" style={{ color: "var(--sf-text-muted)" }}>
            Be the first to discover new arrivals and private sales.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {shop.whatsapp ? (
              <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}?text=Hi! I'd like to stay updated with your exclusive offers.`}
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-8 py-4 text-xs tracking-widest uppercase transition-all hover:opacity-80"
                style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}>
                Connect via WhatsApp
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              </a>
            ) : (
              <Link href={`/store/${slug}/products`}
                className="inline-block px-12 py-4 text-xs tracking-widest uppercase transition-all hover:opacity-70"
                style={{ border: "1px solid var(--sf-primary)", color: "var(--sf-primary)" }}>
                Explore Collection →
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
