
import { Leaf as UiLeaf, MessageCircle as UiMessageCircle, Rocket as UiRocket, CircleCheck as UiCircleCheck, Heart as UiHeart, Star as UiStar, BadgePlus as UiBadgePlus, Flame as UiFlame } from "lucide-react";
import Link from "next/link";
import StorefrontProductCard from "@/components/storefront/ProductCard";

export default function FreshHome({ shop, slug, featured, categories, latest, ts = {} }) {
  const heroHeading    = ts?.hero?.heading    || shop.name;
  const heroSub        = ts?.hero?.subheading || shop.description;
  const ctaLabel       = ts?.hero?.cta_label  || "Shop Now";
  const heroBgImg      = ts?.hero?.bg_image_url;
  const showFeatured   = ts?.sections?.show_featured   !== false;
  const showCategories = ts?.sections?.show_categories !== false;
  const showNewArr     = ts?.sections?.show_new_arrivals !== false;
  const onSaleProducts = latest?.filter(p => p.compare_at_price > p.selling_price) ?? [];

  return (
    <div>
      {/* ── Hero — organic, warm, welcoming ── */}
      <section className="relative overflow-hidden"
        style={heroBgImg
          ? { backgroundImage: `url(${heroBgImg})`, backgroundSize: "cover", backgroundPosition: "center" }
          : { background: "var(--sf-hero-bg)" }}>
        {heroBgImg && <div className="absolute inset-0 bg-black/45" />}
        {!heroBgImg && (
          <>
            <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full blur-3xl opacity-30"
              style={{ backgroundColor: "var(--sf-accent)" }} />
            <div className="absolute -bottom-16 -left-16 w-72 h-72 rounded-full blur-3xl opacity-20"
              style={{ backgroundColor: "var(--sf-primary)" }} />
          </>
        )}
        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
              style={{ backgroundColor: "var(--sf-primary-light)", color: "var(--sf-primary)" }}>
              <UiLeaf aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> {shop.storefront_tagline ?? "Fresh & Natural"}
            </div>
            <h1 className="text-5xl md:text-7xl font-bold leading-[1.1] mb-6"
              style={{ color: heroBgImg ? "#fff" : "var(--sf-text)" }}>
              {heroHeading}
            </h1>
            {heroSub && (
              <p className="text-lg leading-relaxed mb-8 max-w-xl"
                style={{ color: heroBgImg ? "rgba(255,255,255,0.82)" : "var(--sf-text-muted)" }}>
                {heroSub}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <Link href={`/store/${slug}/products`}
                className="inline-flex items-center gap-2 px-8 py-4 font-bold text-sm transition-all hover:scale-105 hover:shadow-lg shadow-md"
                style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)", borderRadius: "var(--sf-radius)" }}>
                {ctaLabel}
              </Link>
              {shop.whatsapp && (
                <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-8 py-4 font-medium text-sm border transition-all hover:scale-105"
                  style={{ borderColor: "var(--sf-primary)", color: heroBgImg ? "#fff" : "var(--sf-primary)", borderRadius: "var(--sf-radius)", backgroundColor: heroBgImg ? "rgba(255,255,255,0.15)" : "white" }}>
                  <UiMessageCircle aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> WhatsApp Order
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Category bubbles ── */}
      {showCategories && categories?.length > 0 && (
        <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold mb-2" style={{ color: "var(--sf-text)" }}>Browse Categories</h2>
              <p className="text-sm" style={{ color: "var(--sf-text-muted)" }}>Handpicked quality in every section</p>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              {categories.map(cat => (
                <Link key={cat.id} href={`/store/${slug}/category/${cat.slug}`}
                  className="group flex items-center gap-3 px-6 py-3 border-2 font-medium text-sm transition-all hover:scale-105 hover:shadow-md"
                  style={{ borderRadius: "var(--sf-radius)", backgroundColor: "var(--sf-bg-card)", borderColor: "var(--sf-border)", color: "var(--sf-text)" }}>
                  {cat.image_url
                    ? <img src={cat.image_url} alt={cat.name} className="w-6 h-6 rounded-full object-cover" />
                    : <span className="text-lg"><UiLeaf aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
                  }
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Feature cards ── */}
      <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: <UiLeaf aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Fresh Quality",  desc: "Direct from source" },
              { icon: <UiRocket aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Fast Delivery",  desc: "Right to your door" },
              { icon: <UiCircleCheck aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Guaranteed",      desc: "100% satisfaction" },
              { icon: <UiHeart aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Eco-Friendly",   desc: "Sustainable packing" },
            ].map(f => (
              <div key={f.title} className="text-center p-5 rounded-2xl"
                style={{ backgroundColor: "var(--sf-bg-card)", border: "1px solid var(--sf-border)" }}>
                <div className="text-4xl mb-3">{f.icon}</div>
                <p className="font-bold text-sm mb-1" style={{ color: "var(--sf-text)" }}>{f.title}</p>
                <p className="text-xs" style={{ color: "var(--sf-text-muted)" }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured products ── */}
      {showFeatured && featured?.length > 0 && (
        <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "var(--sf-primary)" }}><UiStar aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Handpicked</p>
                <h2 className="text-2xl md:text-3xl font-bold" style={{ color: "var(--sf-text)" }}>Today's Best</h2>
              </div>
              <Link href={`/store/${slug}/products`} className="text-sm font-semibold hover:opacity-70 transition-opacity" style={{ color: "var(--sf-primary)" }}>
                See all →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {featured.map(p => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── About snippet ── */}
      {ts?.about?.enabled && ts?.about?.body && (
        <section className="py-20 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {ts.about.image_url && (
              <div className="overflow-hidden aspect-[4/3]" style={{ borderRadius: "var(--sf-radius)" }}>
                <img src={ts.about.image_url} alt="About" className="w-full h-full object-cover" />
              </div>
            )}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4"
                style={{ backgroundColor: "var(--sf-primary-light)", color: "var(--sf-primary)" }}>
                <UiLeaf aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Our Story
              </div>
              <h2 className="text-3xl font-bold mb-4" style={{ color: "var(--sf-text)" }}>{ts.about.title || "About Us"}</h2>
              <p className="leading-relaxed whitespace-pre-line" style={{ color: "var(--sf-text-muted)" }}>{ts.about.body}</p>
              <Link href={`/store/${slug}/about`}
                className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-full text-sm font-semibold"
                style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}>
                Learn more →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── Banner CTA ── */}
      <section className="py-20 px-6 sm:px-8 text-center"
        style={{ background: "linear-gradient(135deg, var(--sf-primary), var(--sf-accent))" }}>
        <p className="text-xs font-bold uppercase tracking-widest mb-3 opacity-80" style={{ color: "var(--sf-text-on-primary)" }}>
          Fresh from farm to table
        </p>
        <h2 className="text-3xl md:text-4xl font-bold mb-6" style={{ color: "var(--sf-text-on-primary)" }}>
          Order Fresh Today
        </h2>
        <Link href={`/store/${slug}/products`}
          className="inline-flex items-center gap-2 px-8 py-4 font-bold text-sm transition-all hover:scale-105 bg-white"
          style={{ borderRadius: "var(--sf-radius)", color: "var(--sf-primary)" }}>
          Browse All Products →
        </Link>
      </section>

      {/* ── New Arrivals ── */}
      {showNewArr && latest?.length > 0 && (
        <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold" style={{ color: "var(--sf-text)" }}>New Arrivals <UiBadgePlus aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></h2>
              <Link href={`/store/${slug}/products`} className="text-sm font-semibold hover:opacity-70" style={{ color: "var(--sf-primary)" }}>
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {latest.slice(0, 8).map(p => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Deals ── */}
      {onSaleProducts.length > 0 && (
        <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full text-sm font-bold text-white bg-red-500">SALE <UiFlame aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
                <h2 className="text-2xl font-bold" style={{ color: "var(--sf-text)" }}>Today's Deals</h2>
              </div>
              <Link href={`/store/${slug}/products`} className="text-sm font-semibold hover:opacity-70" style={{ color: "var(--sf-primary)" }}>
                Shop all →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {onSaleProducts.slice(0, 4).map(p => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
