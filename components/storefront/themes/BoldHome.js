
import { Zap as UiZap, Tag as UiTag } from "lucide-react";
import Link from "next/link";
import StorefrontProductCard from "@/components/storefront/ProductCard";

export default function BoldHome({ shop, slug, featured, categories, latest, ts = {} }) {
  const heroHeading    = ts?.hero?.heading    || shop.name;
  const heroSub        = ts?.hero?.subheading || shop.description;
  const ctaLabel       = ts?.hero?.cta_label  || "SHOP NOW";
  const heroBgImg      = ts?.hero?.bg_image_url;
  const showFeatured   = ts?.sections?.show_featured   !== false;
  const showCategories = ts?.sections?.show_categories !== false;
  const showNewArr     = ts?.sections?.show_new_arrivals !== false;
  const onSaleProducts = latest?.filter(p => p.compare_at_price > p.selling_price) ?? [];

  return (
    <div>
      {/* ── Hero — high-contrast electric ── */}
      <section className="relative min-h-screen flex items-center overflow-hidden"
        style={heroBgImg
          ? { backgroundImage: `url(${heroBgImg})`, backgroundSize: "cover", backgroundPosition: "center" }
          : { background: "var(--sf-hero-bg)" }}>
        {heroBgImg && <div className="absolute inset-0 bg-black/65" />}
        {!heroBgImg && (
          <>
            <div className="absolute inset-0 opacity-5"
              style={{ backgroundImage: "linear-gradient(var(--sf-primary) 1px, transparent 1px), linear-gradient(90deg, var(--sf-primary) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
            <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-20"
              style={{ backgroundColor: "var(--sf-primary)" }} />
          </>
        )}

        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 py-24 w-full">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-8"
              style={{ backgroundColor: "var(--sf-primary-light)", color: "var(--sf-primary)", border: "1px solid var(--sf-primary)" }}>
              <UiZap aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> {shop.storefront_tagline ?? "The Future Is Now"}
            </div>
            <h1 className="text-6xl md:text-8xl font-black leading-[0.95] tracking-tight mb-6"
              style={{ color: heroBgImg ? "#fff" : "var(--sf-text)" }}>
              {heroHeading.toUpperCase()}
            </h1>
            {heroSub && (
              <p className="text-base leading-relaxed mb-10 max-w-lg"
                style={{ color: heroBgImg ? "rgba(255,255,255,0.78)" : "var(--sf-text-muted)" }}>
                {heroSub}
              </p>
            )}
            <div className="flex flex-wrap gap-4">
              <Link href={`/store/${slug}/products`}
                className="inline-flex items-center gap-3 px-8 py-4 font-black text-sm uppercase tracking-widest transition-all hover:scale-105"
                style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)", borderRadius: "var(--sf-radius)", boxShadow: "0 0 30px color-mix(in srgb, var(--sf-primary) 40%, transparent)" }}>
                {ctaLabel}
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link href={`/store/${slug}/products`}
                className="inline-flex items-center gap-2 px-8 py-4 font-bold text-sm uppercase tracking-widest transition-all hover:opacity-70"
                style={{ border: "1px solid var(--sf-border)", color: heroBgImg ? "rgba(255,255,255,0.7)" : "var(--sf-text-muted)", borderRadius: "var(--sf-radius)" }}>
                Browse All
              </Link>
            </div>
          </div>

          {!heroBgImg && (
            <div className="absolute bottom-12 right-8 hidden lg:flex flex-col gap-4">
              {[
                { label: "Products", val: "100+" },
                { label: "Happy Clients", val: "500+" },
                { label: "Years", val: "5+" },
              ].map(s => (
                <div key={s.label} className="text-right">
                  <p className="text-2xl font-black" style={{ color: "var(--sf-primary)" }}>{s.val}</p>
                  <p className="text-xs uppercase tracking-widest" style={{ color: "var(--sf-text-muted)" }}>{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Categories — dark cards ── */}
      {showCategories && categories?.length > 0 && (
        <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-2xl font-black uppercase tracking-tight" style={{ color: "var(--sf-text)" }}>CATEGORIES</h2>
              <Link href={`/store/${slug}/products`}
                className="text-xs font-bold uppercase tracking-widest transition-opacity hover:opacity-60"
                style={{ color: "var(--sf-primary)" }}>All →</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {categories.map(cat => (
                <Link key={cat.id} href={`/store/${slug}/category/${cat.slug}`}
                  className="group p-4 text-center transition-all hover:scale-105 border"
                  style={{ backgroundColor: "var(--sf-bg-card)", borderColor: "var(--sf-border)", borderRadius: "var(--sf-radius)" }}>
                  <div className="w-12 h-12 mx-auto mb-3 flex items-center justify-center text-2xl rounded-xl"
                    style={{ backgroundColor: "var(--sf-primary-light)" }}>
                    {cat.image_url
                      ? <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover rounded-xl" />
                      : <UiTag aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>}
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wider truncate" style={{ color: "var(--sf-text)" }}>{cat.name}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Featured ── */}
      {showFeatured && featured?.length > 0 && (
        <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-1 h-8" style={{ backgroundColor: "var(--sf-primary)" }} />
              <h2 className="text-2xl font-black uppercase tracking-tight" style={{ color: "var(--sf-text)" }}>FEATURED</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {featured.map(p => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── About snippet ── */}
      {ts?.about?.enabled && ts?.about?.body && (
        <section className="py-20 px-6 sm:px-8 relative overflow-hidden"
          style={{ backgroundColor: "var(--sf-bg-card)", borderTop: "1px solid var(--sf-border)" }}>
          <div className="absolute inset-0 opacity-3"
            style={{ backgroundImage: "linear-gradient(var(--sf-primary) 1px, transparent 1px), linear-gradient(90deg, var(--sf-primary) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          <div className="relative max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {ts.about.image_url && (
              <div className="aspect-[4/3] overflow-hidden" style={{ borderRadius: "var(--sf-radius)", border: "1px solid var(--sf-border)" }}>
                <img src={ts.about.image_url} alt="About" className="w-full h-full object-cover" />
              </div>
            )}
            <div>
              <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: "var(--sf-primary)" }}>// ABOUT US</p>
              <h2 className="text-4xl font-black uppercase tracking-tight mb-4" style={{ color: "var(--sf-text)" }}>{ts.about.title || "About Us"}</h2>
              <p className="leading-relaxed whitespace-pre-line" style={{ color: "var(--sf-text-muted)" }}>{ts.about.body}</p>
              <Link href={`/store/${slug}/about`}
                className="inline-flex items-center gap-3 mt-6 px-6 py-3 font-black text-xs uppercase tracking-widest"
                style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)", borderRadius: "var(--sf-radius)" }}>
                READ MORE →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── CTA Banner ── */}
      <section className="py-20 px-6 sm:px-8 relative overflow-hidden"
        style={{ backgroundColor: "var(--sf-bg-card)", borderTop: "1px solid var(--sf-border)", borderBottom: "1px solid var(--sf-border)" }}>
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: "linear-gradient(var(--sf-primary) 1px, transparent 1px), linear-gradient(90deg, var(--sf-primary) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="relative max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight mb-6" style={{ color: "var(--sf-text)" }}>
            DON'T MISS OUT
          </h2>
          <p className="text-base mb-8 max-w-lg mx-auto" style={{ color: "var(--sf-text-muted)" }}>
            Explore our full catalog and find exactly what you're looking for.
          </p>
          <Link href={`/store/${slug}/products`}
            className="inline-flex items-center gap-3 px-10 py-5 font-black text-sm uppercase tracking-widest transition-all hover:scale-105"
            style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)", borderRadius: "var(--sf-radius)" }}>
            EXPLORE ALL PRODUCTS →
          </Link>
        </div>
      </section>

      {/* ── New Drops ── */}
      {showNewArr && latest?.length > 0 && (
        <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-1 h-8" style={{ backgroundColor: "var(--sf-accent)" }} />
              <h2 className="text-2xl font-black uppercase tracking-tight" style={{ color: "var(--sf-text)" }}>NEW DROPS</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {latest.slice(0, 8).map(p => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Limited Deals ── */}
      {onSaleProducts.length > 0 && (
        <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-1 h-8 bg-red-500" />
              <h2 className="text-2xl font-black uppercase tracking-tight" style={{ color: "var(--sf-text)" }}>LIMITED DEALS</h2>
              <span className="px-3 py-1 rounded text-xs font-black uppercase bg-red-500 text-white">SALE</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {onSaleProducts.slice(0, 4).map(p => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
