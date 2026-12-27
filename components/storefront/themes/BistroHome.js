
import { MessageCircle as UiMessageCircle, Clock as UiClock, MapPin as UiMapPin, Phone as UiPhone, Utensils as UiUtensils } from "lucide-react";
import Link from "next/link";
import StorefrontProductCard from "@/components/storefront/ProductCard";

function MenuItem({ product, slug, showPrices }) {
  return (
    <Link href={`/store/${slug}/products/${product.id}`}
      className="group flex items-start gap-4 p-4 transition-all hover:opacity-80"
      style={{ borderBottom: "1px solid var(--sf-border)" }}>
      {product.image_url && (
        <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0">
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <p className="font-semibold text-sm leading-tight" style={{ color: "var(--sf-text)" }}>{product.name}</p>
          {showPrices !== false && (
            <p className="font-bold text-sm shrink-0" style={{ color: "var(--sf-primary)" }}>
              Rs. {Number(product.selling_price).toLocaleString("en-LK")}
            </p>
          )}
        </div>
        {product.description && (
          <p className="text-xs mt-1 leading-relaxed line-clamp-2" style={{ color: "var(--sf-text-muted)" }}>
            {product.description}
          </p>
        )}
      </div>
    </Link>
  );
}

export default function BistroHome({ shop, slug, featured, categories, latest, ts = {} }) {
  const heroHeading    = ts?.hero?.heading    || shop.name;
  const heroSub        = ts?.hero?.subheading || shop.description;
  const ctaLabel       = ts?.hero?.cta_label  || "View Menu";
  const heroBgImg      = ts?.hero?.bg_image_url;
  const showFeatured   = ts?.sections?.show_featured   !== false;
  const showCategories = ts?.sections?.show_categories !== false;
  const showNewArr     = ts?.sections?.show_new_arrivals !== false;

  return (
    <div>
      {/* ── Hero — warm, inviting, food-focused ── */}
      <section className="relative min-h-[80vh] flex items-center overflow-hidden"
        style={heroBgImg
          ? { backgroundImage: `url(${heroBgImg})`, backgroundSize: "cover", backgroundPosition: "center" }
          : { background: "var(--sf-hero-bg)" }}>
        {heroBgImg && <div className="absolute inset-0 bg-black/55" />}
        {!heroBgImg && (
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: "radial-gradient(circle at 30% 50%, var(--sf-primary), transparent 60%)" }} />
        )}

        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 py-24 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            {shop.storefront_tagline && (
              <p className="text-sm font-medium mb-4 uppercase tracking-widest" style={{ color: "var(--sf-primary)" }}>
                ✦ {shop.storefront_tagline}
              </p>
            )}
            <h1 className="text-5xl md:text-7xl font-bold leading-[1.05] mb-6"
              style={{ color: heroBgImg ? "#fff" : "var(--sf-text)" }}>
              {heroHeading}
            </h1>
            {heroSub && (
              <p className="text-base leading-relaxed mb-8 max-w-md"
                style={{ color: heroBgImg ? "rgba(255,255,255,0.8)" : "var(--sf-text-muted)" }}>
                {heroSub}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <Link href={`/store/${slug}/products`}
                className="inline-flex items-center gap-2 px-8 py-4 font-bold text-sm transition-all hover:scale-105 shadow-lg"
                style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)", borderRadius: "var(--sf-radius)" }}>
                {ctaLabel}
              </Link>
              {shop.whatsapp && (
                <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}?text=Hi, I'd like to order from ${encodeURIComponent(shop.name)}!`}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-8 py-4 font-medium text-sm border transition-all hover:scale-105"
                  style={{ borderColor: heroBgImg ? "rgba(255,255,255,0.4)" : "var(--sf-primary)", color: heroBgImg ? "#fff" : "var(--sf-primary)", borderRadius: "var(--sf-radius)" }}>
                  <UiMessageCircle aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Order via WhatsApp
                </a>
              )}
            </div>

            <div className="flex flex-wrap gap-3 mt-8">
              {[
                { icon: <UiClock aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, text: ts?.contact?.hours || shop.opening_hours || "Open Daily" },
                { icon: <UiMapPin aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, text: ts?.contact?.address || shop.city || "Sri Lanka" },
                { icon: <UiPhone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, text: ts?.contact?.phone || shop.phone || "Call us" },
              ].map(chip => (
                <div key={chip.text} className="flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium"
                  style={{ backgroundColor: "var(--sf-primary-light)", color: "var(--sf-text-muted)", border: "1px solid var(--sf-border)" }}>
                  <span>{chip.icon}</span> {chip.text}
                </div>
              ))}
            </div>
          </div>

          {/* Right: featured image collage */}
          {!heroBgImg && featured?.length > 0 && (
            <div className="hidden lg:grid grid-cols-2 gap-3">
              {featured.slice(0, 4).map((p, i) => (
                <div key={p.id}
                  className={`overflow-hidden rounded-2xl ${i === 0 ? "col-span-2 aspect-video" : "aspect-square"}`}
                  style={{ border: "1px solid var(--sf-border)" }}>
                  {p.image_url
                    ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-4xl" style={{ backgroundColor: "var(--sf-bg-card)" }}><UiUtensils aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
                  }
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Category filter bar ── */}
      {showCategories && categories?.length > 0 && (
        <section className="py-6 px-6 sm:px-8 sticky top-16 z-20 backdrop-blur-xl"
          style={{ backgroundColor: "rgba(26,18,8,0.95)", borderBottom: "1px solid var(--sf-border)" }}>
          <div className="max-w-7xl mx-auto flex gap-3 overflow-x-auto pb-1 no-scrollbar">
            <Link href={`/store/${slug}/products`}
              className="shrink-0 px-5 py-2 rounded-full text-sm font-medium transition-all"
              style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}>
              All Items
            </Link>
            {categories.map(cat => (
              <Link key={cat.id} href={`/store/${slug}/category/${cat.slug}`}
                className="shrink-0 px-5 py-2 rounded-full text-sm font-medium transition-all hover:opacity-80"
                style={{ backgroundColor: "var(--sf-bg-card)", color: "var(--sf-text)", border: "1px solid var(--sf-border)" }}>
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Menu — list style ── */}
      {showFeatured && featured?.length > 0 && (
        <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg)" }}>
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
              <h2 className="text-lg font-bold uppercase tracking-[0.2em]" style={{ color: "var(--sf-primary)" }}>Featured Dishes</h2>
              <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
            </div>
            <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--sf-border)" }}>
              {featured.map(p => <MenuItem key={p.id} product={p} slug={slug} showPrices={shop.storefront_show_prices} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── About snippet ── */}
      {ts?.about?.enabled && ts?.about?.body && (
        <section className="py-20 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
              <h2 className="text-lg font-bold uppercase tracking-[0.2em]" style={{ color: "var(--sf-primary)" }}>Our Story</h2>
              <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
              {ts.about.image_url && (
                <div className="rounded-2xl overflow-hidden aspect-[4/3]">
                  <img src={ts.about.image_url} alt="About" className="w-full h-full object-cover" />
                </div>
              )}
              <div>
                <h3 className="text-2xl font-bold mb-4" style={{ color: "var(--sf-text)" }}>{ts.about.title || "About Us"}</h3>
                <p className="leading-relaxed whitespace-pre-line text-sm" style={{ color: "var(--sf-text-muted)" }}>{ts.about.body}</p>
                <Link href={`/store/${slug}/about`}
                  className="inline-flex items-center gap-2 mt-5 text-sm font-semibold"
                  style={{ color: "var(--sf-primary)" }}>
                  Read more →
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── New on menu ── */}
      {showNewArr && latest?.length > 0 && (
        <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
              <h2 className="text-lg font-bold uppercase tracking-[0.2em]" style={{ color: "var(--sf-primary)" }}>New on the Menu</h2>
              <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {latest.slice(0, 6).map(p => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Reservation CTA ── */}
      <section className="py-20 px-6 sm:px-8 text-center" style={{ backgroundColor: "var(--sf-bg-card)", borderTop: "1px solid var(--sf-border)" }}>
        <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "var(--sf-primary)" }}>Reserve Your Table</p>
        <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: "var(--sf-text)" }}>Come Dine With Us</h2>
        <p className="text-sm mb-8 max-w-md mx-auto" style={{ color: "var(--sf-text-muted)" }}>
          {ts?.contact?.address || shop.city || "Visit us"} — {ts?.contact?.phone || shop.phone || "Call to book"}
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          {(ts?.contact?.phone || shop.phone) && (
            <a href={`tel:${(ts?.contact?.phone || shop.phone)}`}
              className="inline-flex items-center gap-2 px-8 py-4 font-bold text-sm transition-all hover:scale-105"
              style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)", borderRadius: "var(--sf-radius)" }}>
              <UiPhone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Call to Book
            </a>
          )}
          {shop.whatsapp && (
            <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-8 py-4 font-medium text-sm border transition-all hover:scale-105"
              style={{ borderColor: "var(--sf-border)", color: "var(--sf-text)", borderRadius: "var(--sf-radius)" }}>
              <UiMessageCircle aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> WhatsApp
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
