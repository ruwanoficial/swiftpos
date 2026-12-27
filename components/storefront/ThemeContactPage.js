
import { MapPin as UiMapPin, Phone as UiPhone, Mail as UiMail, Clock as UiClock, MessageCircle as UiMessageCircle, Map as UiMap, Heart as UiHeart } from "lucide-react";
// ── Theme-aware Contact Page ──────────────────────────────────────────────────
// Each theme renders a completely different contact layout.

function ContactCard({ icon, label, value, href }) {
  if (!value) return null;
  const inner = (
    <div className="flex flex-col items-center text-center gap-2">
      <div className="text-3xl mb-1">{icon}</div>
      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--sf-primary)" }}>{label}</p>
      <p className="text-sm" style={{ color: "var(--sf-text)" }}>{value}</p>
    </div>
  );
  return href
    ? <a href={href} className="block p-6 rounded-2xl transition-all hover:scale-105" style={{ backgroundColor: "var(--sf-bg-card)", border: "1px solid var(--sf-border)" }}>{inner}</a>
    : <div className="p-6 rounded-2xl" style={{ backgroundColor: "var(--sf-bg-card)", border: "1px solid var(--sf-border)" }}>{inner}</div>;
}

// ── Breeze Contact ────────────────────────────────────────────────────────────
function BreezeContact({ shop, slug, ts }) {
  const contact = ts?.contact ?? {};
  const phone   = contact.phone || shop.phone;
  const email   = contact.email || shop.email;
  const address = contact.address || (shop.city ? `${shop.city}${shop.country ? ", " + shop.country : ""}` : "");
  const hours   = contact.hours;

  return (
    <div>
      <section className="py-20 px-4 sm:px-6 text-center" style={{ background: "var(--sf-hero-bg)" }}>
        <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "var(--sf-primary)" }}><UiMapPin aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Find Us</p>
        <h1 className="text-5xl md:text-6xl font-bold mb-4" style={{ color: "var(--sf-text)" }}>Contact Us</h1>
        <p className="text-lg max-w-xl mx-auto" style={{ color: "var(--sf-text-muted)" }}>
          We'd love to hear from you. Reach out through any of the options below.
        </p>
      </section>

      <section className="py-20 px-4 sm:px-6" style={{ backgroundColor: "var(--sf-bg)" }}>
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <ContactCard icon={<UiPhone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} label="Phone" value={phone} href={phone ? `tel:${phone}` : null} />
            <ContactCard icon={<UiMail aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} label="Email" value={email} href={email ? `mailto:${email}` : null} />
            <ContactCard icon={<UiMapPin aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} label="Address" value={address} href={contact.maps_url || null} />
            <ContactCard icon={<UiClock aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} label="Hours" value={hours} />
          </div>

          {shop.whatsapp && (
            <div className="text-center mt-8">
              <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}?text=Hi ${encodeURIComponent(shop.name)}!`}
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-8 py-4 font-bold text-sm rounded-2xl transition-all hover:scale-105"
                style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}>
                <UiMessageCircle aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Chat on WhatsApp
              </a>
            </div>
          )}

          {contact.maps_url && (
            <div className="mt-10">
              <a href={contact.maps_url} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl text-sm font-semibold border transition-all hover:opacity-80"
                style={{ borderColor: "var(--sf-border)", color: "var(--sf-text-muted)", backgroundColor: "var(--sf-bg-soft)" }}>
                <UiMap aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Open in Google Maps
              </a>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// ── Luxe Contact ──────────────────────────────────────────────────────────────
function LuxeContact({ shop, slug, ts }) {
  const contact = ts?.contact ?? {};
  const phone   = contact.phone || shop.phone;
  const email   = contact.email || shop.email;
  const address = contact.address || shop.city;

  return (
    <div style={{ fontFamily: "var(--sf-font)" }}>
      <section className="min-h-[50vh] flex items-center py-24 px-8 sm:px-12" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
        <div className="max-w-4xl mx-auto w-full">
          <p className="text-xs tracking-[0.4em] uppercase mb-6" style={{ color: "var(--sf-primary)" }}>Get in Touch</p>
          <h1 className="text-6xl md:text-8xl font-light mb-16" style={{ color: "var(--sf-text)" }}>Contact</h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { label: "Visit", icon: <UiMapPin aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, val: address },
              { label: "Call",  icon: <UiPhone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, val: phone,  href: phone ? `tel:${phone}` : null },
              { label: "Write", icon: <UiMail aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, val: email,  href: email ? `mailto:${email}` : null },
            ].filter(c => c.val).map(c => (
              <div key={c.label}>
                <p className="text-xs tracking-[0.4em] uppercase mb-3" style={{ color: "var(--sf-primary)" }}>{c.label}</p>
                {c.href
                  ? <a href={c.href} className="font-light text-lg transition-opacity hover:opacity-60" style={{ color: "var(--sf-text)" }}>{c.val}</a>
                  : <p className="font-light text-lg" style={{ color: "var(--sf-text)" }}>{c.val}</p>
                }
              </div>
            ))}
          </div>
          {contact.hours && (
            <div className="mt-12 pt-12" style={{ borderTop: "1px solid var(--sf-border)" }}>
              <p className="text-xs tracking-[0.4em] uppercase mb-3" style={{ color: "var(--sf-primary)" }}>Hours</p>
              <p className="font-light whitespace-pre-line" style={{ color: "var(--sf-text-muted)" }}>{contact.hours}</p>
            </div>
          )}
        </div>
      </section>
      {shop.whatsapp && (
        <section className="py-12 px-8 sm:px-12 text-center" style={{ backgroundColor: "var(--sf-bg)" }}>
          <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
            className="inline-block px-12 py-4 text-xs tracking-widest uppercase transition-opacity hover:opacity-70"
            style={{ border: "1px solid var(--sf-primary)", color: "var(--sf-primary)" }}>
            Chat on WhatsApp
          </a>
        </section>
      )}
    </div>
  );
}

// ── Fresh Contact ─────────────────────────────────────────────────────────────
function FreshContact({ shop, slug, ts }) {
  const contact = ts?.contact ?? {};
  const phone   = contact.phone || shop.phone;
  const email   = contact.email || shop.email;
  const address = contact.address || shop.city;

  return (
    <div>
      <section className="py-20 px-6 sm:px-8 text-center" style={{ background: "var(--sf-hero-bg)" }}>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
          style={{ backgroundColor: "var(--sf-primary-light)", color: "var(--sf-primary)" }}>
          <UiHeart aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Say Hello
        </div>
        <h1 className="text-5xl md:text-6xl font-bold mb-4" style={{ color: "var(--sf-text)" }}>Get in Touch</h1>
        <p className="text-base max-w-md mx-auto" style={{ color: "var(--sf-text-muted)" }}>
          We're always happy to hear from you. Reach out and we'll get back to you quickly.
        </p>
      </section>

      <section className="py-20 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg)" }}>
        <div className="max-w-3xl mx-auto space-y-4">
          {[
            { icon: <UiPhone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, label: "Give us a call",   val: phone,   href: phone  ? `tel:${phone}`   : null },
            { icon: <UiMail aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, label: "Drop us an email", val: email,   href: email  ? `mailto:${email}` : null },
            { icon: <UiMapPin aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, label: "Come visit us",    val: address, href: contact.maps_url || null },
          ].filter(c => c.val).map(c => (
            <a key={c.label} href={c.href || "#"}
              className="flex items-center gap-5 p-5 border-2 transition-all hover:scale-[1.02]"
              style={{ borderRadius: "var(--sf-radius)", backgroundColor: "var(--sf-bg-card)", borderColor: "var(--sf-border)" }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                style={{ backgroundColor: "var(--sf-primary-light)" }}>
                {c.icon}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider mb-0.5" style={{ color: "var(--sf-primary)" }}>{c.label}</p>
                <p className="font-semibold" style={{ color: "var(--sf-text)" }}>{c.val}</p>
              </div>
              <div className="ml-auto text-lg" style={{ color: "var(--sf-text-muted)" }}>→</div>
            </a>
          ))}

          {contact.hours && (
            <div className="p-5 border-2" style={{ borderRadius: "var(--sf-radius)", backgroundColor: "var(--sf-bg-soft)", borderColor: "var(--sf-border)" }}>
              <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: "var(--sf-primary)" }}><UiClock aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Opening Hours</p>
              <p className="text-sm whitespace-pre-line" style={{ color: "var(--sf-text)" }}>{contact.hours}</p>
            </div>
          )}

          {shop.whatsapp && (
            <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}?text=Hi ${encodeURIComponent(shop.name)}!`}
              target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 w-full py-4 font-bold text-sm transition-all hover:scale-[1.02]"
              style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)", borderRadius: "var(--sf-radius)" }}>
              <UiMessageCircle aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Chat on WhatsApp
            </a>
          )}
        </div>
      </section>
    </div>
  );
}

// ── Bold Contact ──────────────────────────────────────────────────────────────
function BoldContact({ shop, slug, ts }) {
  const contact = ts?.contact ?? {};
  const phone   = contact.phone || shop.phone;
  const email   = contact.email || shop.email;
  const address = contact.address || shop.city;

  return (
    <div>
      <section className="relative py-24 px-6 sm:px-8 overflow-hidden" style={{ background: "var(--sf-hero-bg)" }}>
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: "linear-gradient(var(--sf-primary) 1px, transparent 1px), linear-gradient(90deg, var(--sf-primary) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        <div className="relative max-w-4xl mx-auto">
          <p className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: "var(--sf-primary)" }}>// CONTACT</p>
          <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tight mb-6" style={{ color: "var(--sf-text)" }}>
            REACH OUT
          </h1>
        </div>
      </section>

      <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg)" }}>
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: "PHONE",    val: phone,   href: phone  ? `tel:${phone}`   : null },
            { label: "EMAIL",    val: email,   href: email  ? `mailto:${email}` : null },
            { label: "LOCATION", val: address, href: contact.maps_url || null },
          ].filter(c => c.val).map(c => (
            <a key={c.label} href={c.href || "#"}
              className="block p-6 border transition-all hover:border-opacity-100"
              style={{ backgroundColor: "var(--sf-bg-card)", borderColor: "var(--sf-border)", borderRadius: "var(--sf-radius)" }}>
              <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: "var(--sf-primary)" }}>{c.label}</p>
              <p className="font-bold" style={{ color: "var(--sf-text)" }}>{c.val}</p>
            </a>
          ))}
        </div>

        {contact.hours && (
          <div className="max-w-4xl mx-auto mt-4 p-6 border"
            style={{ backgroundColor: "var(--sf-bg-card)", borderColor: "var(--sf-border)", borderRadius: "var(--sf-radius)" }}>
            <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: "var(--sf-primary)" }}>HOURS</p>
            <p className="font-bold whitespace-pre-line" style={{ color: "var(--sf-text)" }}>{contact.hours}</p>
          </div>
        )}

        {shop.whatsapp && (
          <div className="max-w-4xl mx-auto mt-10 text-center">
            <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-3 px-10 py-5 font-black text-sm uppercase tracking-widest transition-all hover:scale-105"
              style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)", borderRadius: "var(--sf-radius)", boxShadow: "0 0 30px color-mix(in srgb, var(--sf-primary) 40%, transparent)" }}>
              <UiMessageCircle aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> CHAT ON WHATSAPP →
            </a>
          </div>
        )}
      </section>
    </div>
  );
}

// ── Bistro Contact ────────────────────────────────────────────────────────────
function BistroContact({ shop, slug, ts }) {
  const contact = ts?.contact ?? {};
  const phone   = contact.phone || shop.phone;
  const email   = contact.email || shop.email;
  const address = contact.address || shop.city;

  return (
    <div style={{ fontFamily: "var(--sf-font)" }}>
      <section className="py-20 px-6 sm:px-8 text-center" style={{ backgroundColor: "var(--sf-bg)" }}>
        <div className="flex items-center gap-4 justify-center mb-6">
          <div className="h-px w-16" style={{ backgroundColor: "var(--sf-primary)" }} />
          <p className="text-xs uppercase tracking-[0.3em]" style={{ color: "var(--sf-primary)" }}>Reservations & Enquiries</p>
          <div className="h-px w-16" style={{ backgroundColor: "var(--sf-primary)" }} />
        </div>
        <h1 className="text-5xl md:text-7xl font-bold mb-4" style={{ color: "var(--sf-text)" }}>Find Us</h1>
      </section>

      <section className="py-16 px-6 sm:px-8" style={{ backgroundColor: "var(--sf-bg-soft)" }}>
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-8 rounded-2xl" style={{ backgroundColor: "var(--sf-bg-card)", border: "1px solid var(--sf-border)" }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
              <p className="text-xs uppercase tracking-[0.3em]" style={{ color: "var(--sf-primary)" }}>Contact</p>
              <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
            </div>
            <div className="space-y-5">
              {address && (
                <div className="flex items-start gap-3">
                  <span className="text-lg mt-0.5"><UiMapPin aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
                  <div>
                    <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: "var(--sf-text-muted)" }}>Address</p>
                    <p className="font-medium" style={{ color: "var(--sf-text)" }}>{address}</p>
                    {contact.maps_url && (
                      <a href={contact.maps_url} target="_blank" rel="noopener noreferrer"
                        className="text-xs mt-1 inline-block" style={{ color: "var(--sf-primary)" }}>
                        View on Maps →
                      </a>
                    )}
                  </div>
                </div>
              )}
              {phone && (
                <div className="flex items-center gap-3">
                  <span className="text-lg"><UiPhone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
                  <div>
                    <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: "var(--sf-text-muted)" }}>Phone</p>
                    <a href={`tel:${phone}`} className="font-medium hover:opacity-70" style={{ color: "var(--sf-text)" }}>{phone}</a>
                  </div>
                </div>
              )}
              {email && (
                <div className="flex items-center gap-3">
                  <span className="text-lg"><UiMail aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
                  <div>
                    <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: "var(--sf-text-muted)" }}>Email</p>
                    <a href={`mailto:${email}`} className="font-medium hover:opacity-70" style={{ color: "var(--sf-text)" }}>{email}</a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {contact.hours && (
            <div className="p-8 rounded-2xl" style={{ backgroundColor: "var(--sf-bg-card)", border: "1px solid var(--sf-border)" }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
                <p className="text-xs uppercase tracking-[0.3em]" style={{ color: "var(--sf-primary)" }}>Hours</p>
                <div className="h-px flex-1" style={{ backgroundColor: "var(--sf-border)" }} />
              </div>
              <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--sf-text-muted)" }}>{contact.hours}</p>

              {shop.whatsapp && (
                <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}?text=Hi, I'd like to make a reservation at ${encodeURIComponent(shop.name)}!`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 mt-8 py-4 font-bold text-sm transition-all hover:scale-105"
                  style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)", borderRadius: "var(--sf-radius)" }}>
                  <UiMessageCircle aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> WhatsApp Reservation
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// ── Dispatcher ────────────────────────────────────────────────────────────────
export default function ThemeContactPage({ shop, slug, ts }) {
  const theme = shop?.storefront_theme ?? "breeze";
  const props = { shop, slug, ts };

  if (theme === "luxe")   return <LuxeContact   {...props} />;
  if (theme === "fresh")  return <FreshContact  {...props} />;
  if (theme === "bold")   return <BoldContact   {...props} />;
  if (theme === "bistro") return <BistroContact {...props} />;
  return <BreezeContact {...props} />;
}
