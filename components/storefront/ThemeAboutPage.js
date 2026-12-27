
import { Phone as UiPhone, Mail as UiMail, MapPin as UiMapPin, Clock as UiClock, Leaf as UiLeaf, Heart as UiHeart, Handshake as UiHandshake, Sparkles as UiSparkles } from "lucide-react";
import Link from "next/link";

// ── Breeze About — clean 2-col, light, professional ─────────────────────────
function BreezeAbout({ shop, slug, ts }) {
  const title = ts?.about?.title || "About Us";
  const body  = ts?.about?.body  || shop.description || "Welcome to our store.";
  const img   = ts?.about?.image_url;
  const contact = ts?.contact ?? {};

  return (
    <div>
      {/* Hero */}
      <section className="py-20 px-4 sm:px-6" style={{ background: "var(--sf-hero-bg)" }}>
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "var(--sf-primary)" }}>✦ Our Story</p>
          <h1 className="text-5xl md:text-6xl font-bold mb-4" style={{ color: "var(--sf-text)" }}>{title}</h1>
          <p className="text-lg max-w-xl mx-auto" style={{ color: "var(--sf-text-muted)" }}>
            {shop.storefront_tagline || `Learn more about ${shop.name}`}
          </p>
        </div>
      </section>

      {/* Main content */}
      <section className="py-20 px-4 sm:px-6" style={{ backgroundColor: "var(--sf-bg)" }}>
        <div className="max-w-5xl mx-auto">
          <div className={`grid grid-cols-1 ${img ? "md:grid-cols-2" : ""} gap-14 items-center`}>
            {img && (
              <div className="rounded-3xl overflow-hidden aspect-[4/3] shadow-2xl">
                <img src={img} alt={title} className="w-full h-full object-cover" />
              </div>
            )}
            <div className={!img ? "max-w-3xl" : ""}>
              <h2 className="text-3xl font-bold mb-6" style={{ color: "var(--sf-text)" }}>{title}</h2>
              <div className="text-base leading-relaxed whitespace-pre-line" style={{ color: "var(--sf-text-muted)" }}>{body}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact tiles */}
      {(contact.phone || contact.email || contact.address || shop.phone || shop.email) && (
        <section className="py-16 px-4 sm:px-6" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-8 text-center" style={{ color: "var(--sf-text)" }}>Get in Touch</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: <UiPhone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, label: "Phone", val: contact.phone || shop.phone },
                { icon: <UiMail aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, label: "Email", val: contact.email || shop.email },
                { icon: <UiMapPin aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, label: "Address", val: contact.address || shop.city },
              ].filter(c => c.val).map(c => (
                <div key={c.label} className="p-6 rounded-2xl text-center"
                  style={{ backgroundColor: "var(--sf-bg-card)", border: "1px solid var(--sf-border)" }}>
                  <div className="text-3xl mb-3">{c.icon}</div>
                  <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "var(--sf-primary)" }}>{c.label}</p>
                  <p className="text-sm" style={{ color: "var(--sf-text)" }}>{c.val}</p>
                </div>
              ))}
            </div>
            {contact.hours && (
              <div className="mt-4 p-5 rounded-2xl text-center"
                style={{ backgroundColor: "var(--sf-bg-card)", border: "1px solid var(--sf-border)" }}>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "var(--sf-primary)" }}><UiClock aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Hours</p>
                <p className="text-sm whitespace-pre-line" style={{ color: "var(--sf-text)" }}>{contact.hours}</p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

// ── Luxe About — editorial dark, full-bleed image header ─────────────────────
function LuxeAbout({ shop, slug, ts }) {
  const title = ts?.about?.title || "Our Story";
  const body  = ts?.about?.body  || shop.description || "";
  const img   = ts?.about?.image_url;
  const contact = ts?.contact ?? {};

  return (
    <div style={{ fontFamily: "var(--sf-font)" }}>
      {/* Full-bleed image header */}
      <section className="relative h-[60vh] flex items-end overflow-hidden"
        style={{ backgroundColor: "var(--sf-bg-soft)" }}>
        {img && <img src={img} alt={title} className="absolute inset-0 w-full h-full object-cover" />}
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 60%)" }} />
        <div className="relative max-w-7xl mx-auto px-12 pb-16 w-full">
          <p className="text-xs tracking-[0.4em] uppercase mb-3" style={{ color: "var(--sf-primary)" }}>Our Story</p>
          <h1 className="text-6xl md:text-8xl font-light text-white">{title}</h1>
        </div>
      </section>

      {/* Body */}
      <section className="py-24 px-8 sm:px-12" style={{ backgroundColor: "var(--sf-bg)" }}>
        <div className="max-w-3xl mx-auto">
          <div className="text-lg font-light leading-[1.9] whitespace-pre-line" style={{ color: "var(--sf-text-muted)" }}>
            {body || `Welcome to ${shop.name}. We are dedicated to providing the finest quality products.`}
          </div>
        </div>
      </section>

      {/* Minimal contact */}
      {(contact.phone || contact.email || contact.address) && (
        <section className="py-16 px-8 sm:px-12" style={{ backgroundColor: "var(--sf-bg-soft)", borderTop: "1px solid var(--sf-border)" }}>
          <div className="max-w-4xl mx-auto">
            <p className="text-xs tracking-[0.4em] uppercase mb-10" style={{ color: "var(--sf-primary)" }}>Contact</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { label: "Phone", val: contact.phone || shop.phone },
                { label: "Email", val: contact.email || shop.email },
                { label: "Location", val: contact.address || shop.city },
              ].filter(c => c.val).map(c => (
                <div key={c.label}>
                  <p className="text-xs tracking-[0.3em] uppercase mb-2" style={{ color: "var(--sf-text-muted)" }}>{c.label}</p>
                  <p className="font-light" style={{ color: "var(--sf-text)" }}>{c.val}</p>
                  {contact.hours && c.label === "Location" && (
                    <p className="text-xs mt-2 font-light" style={{ color: "var(--sf-text-muted)" }}>{contact.hours}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

// ── Fresh About — warm organic feel ──────────────────────────────────────────
function FreshAbout({ shop, slug, ts }) {
  const title = ts?.about?.title || "About Us";
  const body  = ts?.about?.body  || shop.description || "";
  const img   = ts?.about?.image_url;
  const contact = ts?.contact ?? {};

  return (
    <div>
      {/* Hero */}
      <section className="py-20 px-6 sm:px-8 text-center" style={{ background: "var(--sf-hero-bg)" }}>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
          style={{ backgroundColor: "var(--sf-primary-light)", color: "var(--sf-primary)" }}>
          <UiLeaf aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Our Story
        </div>
        <h1 className="text-5xl md:text-6xl font-bold mb-4" style={{ color: "var(--sf-text)" }}>{title}</h1>
        <p className="text-base max-w-lg mx-auto" style={{ color: "var(--sf-text-muted)" }}>
          {shop.storefront_tagline || `Welcome to ${shop.name}`}
        </p>
      </section>

      {/* Story */}
      <section className="py-20 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg)" }}>
        <div className="max-w-5xl mx-auto">
          <div className={`grid grid-cols-1 ${img ? "md:grid-cols-2" : ""} gap-12 items-center`}>
            {img && (
              <div className="overflow-hidden aspect-[4/3]" style={{ borderRadius: "var(--sf-radius)" }}>
                <img src={img} alt={title} className="w-full h-full object-cover" />
              </div>
            )}
            <div>
              <h2 className="text-3xl font-bold mb-6" style={{ color: "var(--sf-text)" }}>{title}</h2>
              <div className="leading-relaxed whitespace-pre-line" style={{ color: "var(--sf-text-muted)" }}>
                {body || `We believe in bringing you the freshest, highest-quality products sourced with care.`}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[
              { icon: <UiLeaf aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Natural",    desc: "Always fresh" },
              { icon: <UiHeart aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Ethical",    desc: "Sustainably sourced" },
              { icon: <UiHandshake aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Community",  desc: "Local first" },
              { icon: <UiSparkles aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Quality",    desc: "No compromises" },
            ].map(v => (
              <div key={v.title} className="text-center p-5 rounded-2xl"
                style={{ backgroundColor: "var(--sf-bg-card)", border: "1px solid var(--sf-border)" }}>
                <div className="text-3xl mb-2">{v.icon}</div>
                <p className="font-bold text-sm" style={{ color: "var(--sf-text)" }}>{v.title}</p>
                <p className="text-xs mt-1" style={{ color: "var(--sf-text-muted)" }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      {(contact.phone || contact.email || contact.address || shop.phone) && (
        <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg)" }}>
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl font-bold mb-8" style={{ color: "var(--sf-text)" }}><UiLeaf aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Visit or Contact Us</h2>
            <div className="flex flex-wrap justify-center gap-4">
              {[
                { icon: <UiPhone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, val: contact.phone || shop.phone, href: `tel:${contact.phone || shop.phone}` },
                { icon: <UiMail aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, val: contact.email || shop.email, href: `mailto:${contact.email || shop.email}` },
                { icon: <UiMapPin aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, val: contact.address || shop.city, href: contact.maps_url || null },
              ].filter(c => c.val).map(c => (
                <a key={c.icon} href={c.href || "#"}
                  className="flex items-center gap-2 px-5 py-3 rounded-full font-medium text-sm transition-all hover:scale-105"
                  style={{ backgroundColor: "var(--sf-primary-light)", color: "var(--sf-primary)" }}>
                  {c.icon} {c.val}
                </a>
              ))}
            </div>
            {contact.hours && (
              <p className="mt-6 text-sm" style={{ color: "var(--sf-text-muted)" }}><UiClock aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> {contact.hours}</p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

// ── Bold About — dark, high-contrast, stats ───────────────────────────────────
function BoldAbout({ shop, slug, ts }) {
  const title = ts?.about?.title || "About Us";
  const body  = ts?.about?.body  || shop.description || "";
  const img   = ts?.about?.image_url;
  const contact = ts?.contact ?? {};

  return (
    <div>
      {/* Hero */}
      <section className="relative py-24 px-6 sm:px-8 overflow-hidden" style={{ background: "var(--sf-hero-bg)" }}>
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: "linear-gradient(var(--sf-primary) 1px, transparent 1px), linear-gradient(90deg, var(--sf-primary) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        <div className="relative max-w-4xl mx-auto">
          <p className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: "var(--sf-primary)" }}>// WHO WE ARE</p>
          <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tight mb-6" style={{ color: "var(--sf-text)" }}>
            {title.toUpperCase()}
          </h1>
          <p className="text-base max-w-lg" style={{ color: "var(--sf-text-muted)" }}>
            {shop.storefront_tagline || shop.name}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg)" }}>
        <div className="max-w-5xl mx-auto">
          <div className={`grid grid-cols-1 ${img ? "md:grid-cols-2" : ""} gap-12 items-center`}>
            {img && (
              <div className="aspect-[4/3] overflow-hidden" style={{ borderRadius: "var(--sf-radius)", border: "1px solid var(--sf-border)" }}>
                <img src={img} alt={title} className="w-full h-full object-cover" />
              </div>
            )}
            <div>
              <div className="w-8 h-1 mb-6" style={{ backgroundColor: "var(--sf-primary)" }} />
              <div className="text-base leading-relaxed whitespace-pre-line" style={{ color: "var(--sf-text-muted)" }}>
                {body || `We push boundaries and deliver exceptional products to our customers.`}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact - dark cards */}
      {(contact.phone || contact.email || contact.address || shop.phone) && (
        <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-1 h-8" style={{ backgroundColor: "var(--sf-primary)" }} />
              <h2 className="text-2xl font-black uppercase tracking-tight" style={{ color: "var(--sf-text)" }}>CONTACT</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { label: "PHONE", val: contact.phone || shop.phone },
                { label: "EMAIL", val: contact.email || shop.email },
                { label: "LOCATION", val: contact.address || shop.city },
              ].filter(c => c.val).map(c => (
                <div key={c.label} className="p-5 border"
                  style={{ backgroundColor: "var(--sf-bg-card)", borderColor: "var(--sf-border)", borderRadius: "var(--sf-radius)" }}>
                  <p className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: "var(--sf-primary)" }}>{c.label}</p>
                  <p className="font-bold" style={{ color: "var(--sf-text)" }}>{c.val}</p>
                </div>
              ))}
            </div>
            {contact.hours && (
              <div className="mt-4 p-5 border"
                style={{ backgroundColor: "var(--sf-bg-card)", borderColor: "var(--sf-border)", borderRadius: "var(--sf-radius)" }}>
                <p className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: "var(--sf-primary)" }}>HOURS</p>
                <p className="font-bold whitespace-pre-line" style={{ color: "var(--sf-text)" }}>{contact.hours}</p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

// ── Bistro About — warm, story-driven, restaurant feel ────────────────────────
function BistroAbout({ shop, slug, ts }) {
  const title = ts?.about?.title || "Our Story";
  const body  = ts?.about?.body  || shop.description || "";
  const img   = ts?.about?.image_url;
  const contact = ts?.contact ?? {};

  return (
    <div style={{ fontFamily: "var(--sf-font)" }}>
      {/* Hero */}
      <section className="relative py-24 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg)" }}>
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 70% 50%, var(--sf-primary), transparent 50%)" }} />
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="flex items-center gap-4 justify-center mb-6">
            <div className="h-px w-16" style={{ backgroundColor: "var(--sf-primary)" }} />
            <p className="text-xs uppercase tracking-[0.3em] font-medium" style={{ color: "var(--sf-primary)" }}>Est. Since Day One</p>
            <div className="h-px w-16" style={{ backgroundColor: "var(--sf-primary)" }} />
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-4" style={{ color: "var(--sf-text)" }}>{title}</h1>
          <p className="text-base max-w-lg mx-auto" style={{ color: "var(--sf-text-muted)" }}>
            {shop.storefront_tagline || `The story behind ${shop.name}`}
          </p>
        </div>
      </section>

      {/* Story section */}
      <section className="py-20 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
        <div className="max-w-5xl mx-auto">
          <div className={`grid grid-cols-1 ${img ? "md:grid-cols-2" : ""} gap-12 items-center`}>
            {img && (
              <div className="rounded-2xl overflow-hidden aspect-[4/3]" style={{ border: "1px solid var(--sf-border)" }}>
                <img src={img} alt={title} className="w-full h-full object-cover" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
                <span className="text-lg" style={{ color: "var(--sf-primary)" }}>✦</span>
                <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
              </div>
              <div className="text-base leading-relaxed whitespace-pre-line" style={{ color: "var(--sf-text-muted)" }}>
                {body || `${shop.name} was born from a passion for extraordinary experiences. Every detail matters, every moment counts.`}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Info & Hours */}
      <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg)" }}>
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Contact info */}
            <div className="p-8 rounded-2xl" style={{ backgroundColor: "var(--sf-bg-card)", border: "1px solid var(--sf-border)" }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
                <p className="text-xs uppercase tracking-[0.3em]" style={{ color: "var(--sf-primary)" }}>Find Us</p>
                <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
              </div>
              <div className="space-y-4">
                {(contact.address || shop.city) && (
                  <div className="flex items-start gap-3">
                    <span className="text-base mt-0.5"><UiMapPin aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
                    <p className="text-sm" style={{ color: "var(--sf-text-muted)" }}>{contact.address || shop.city}</p>
                  </div>
                )}
                {(contact.phone || shop.phone) && (
                  <div className="flex items-center gap-3">
                    <span className="text-base"><UiPhone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
                    <a href={`tel:${contact.phone || shop.phone}`} className="text-sm hover:opacity-70" style={{ color: "var(--sf-text-muted)" }}>
                      {contact.phone || shop.phone}
                    </a>
                  </div>
                )}
                {(contact.email || shop.email) && (
                  <div className="flex items-center gap-3">
                    <span className="text-base"><UiMail aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
                    <a href={`mailto:${contact.email || shop.email}`} className="text-sm hover:opacity-70" style={{ color: "var(--sf-text-muted)" }}>
                      {contact.email || shop.email}
                    </a>
                  </div>
                )}
                {contact.maps_url && (
                  <a href={contact.maps_url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-2 text-xs font-semibold"
                    style={{ color: "var(--sf-primary)" }}>
                    View on Maps →
                  </a>
                )}
              </div>
            </div>

            {/* Hours */}
            {contact.hours && (
              <div className="p-8 rounded-2xl" style={{ backgroundColor: "var(--sf-bg-card)", border: "1px solid var(--sf-border)" }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
                  <p className="text-xs uppercase tracking-[0.3em]" style={{ color: "var(--sf-primary)" }}>Hours</p>
                  <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--sf-text-muted)" }}>{contact.hours}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

// ── Dispatcher ────────────────────────────────────────────────────────────────
export default function ThemeAboutPage({ shop, slug, ts }) {
  const theme = shop?.storefront_theme ?? "breeze";
  const props = { shop, slug, ts };

  if (theme === "luxe")   return <LuxeAbout   {...props} />;
  if (theme === "fresh")  return <FreshAbout  {...props} />;
  if (theme === "bold")   return <BoldAbout   {...props} />;
  if (theme === "bistro") return <BistroAbout {...props} />;
  return <BreezeAbout {...props} />;
}
