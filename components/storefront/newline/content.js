import { resolveTarget } from "./catalog.mjs";
import { useState, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  ChevronLeft,
  Clock,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Quote,
  Plus,
  Building2,
  Wrench,
} from "lucide-react";
import { Rotate } from "./motion";
import { infoPages } from "./pages";

export function Details({ shop, compact = false }) {
  const wa = shop.whatsapp?.replace(/\D/g, "").replace(/^0(?=\d{9}$)/, "94");
  const url = shop.ts.contact?.maps_url;
  return (
    <div className="contacts">
      {shop.phone && (
        <a href={"tel:" + shop.phone}>
          <Phone />
          {shop.phone}
        </a>
      )}
      {wa && (
        <a target="_blank" rel="noreferrer" href={"https://wa.me/" + wa}>
          <MessageCircle /> WhatsApp
        </a>
      )}
      {!compact && shop.email && (
        <a href={"mailto:" + shop.email}>
          <Mail />
          {shop.email}
        </a>
      )}
      {!compact && shop.address && (
        <a
          href={
            /^https?:\/\//.test(url)
              ? url
              : "https://www.google.com/maps/search/?api=1&query=" +
                encodeURIComponent(shop.address)
          }
          target="_blank"
          rel="noreferrer"
        >
          <MapPin />
          {shop.address}
        </a>
      )}
      {!compact && shop.ts.contact?.hours && (
        <span>
          <Clock />
          {shop.ts.contact.hours}
        </span>
      )}
    </div>
  );
}
export function Top({ shop, url, offers, money }) {
  const nl = shop.ts.newline || {};
  const items = [
    ...[shop.announcement, nl.announcement2, nl.announcement3]
      .filter(Boolean)
      .map((text) => ["products", text]),
    ...(shop.orders && nl.autoNews !== false
      ? [
          [
            "delivery",
            "Bank transfer for products · Pay the courier on arrival",
          ],
        ]
      : []),
  ];
  if (offers.length && nl.autoNews !== false)
    items.push([
      "deals",
      "Save up to " +
        money(Math.max(...offers.map((p) => p.old - p.price))) +
        " on selected products",
    ]);
  if (nl.repairs !== false && nl.autoNews !== false)
    items.push([
      "repairs",
      nl.repairNotice || "Laptop running slowly? Talk to our repair team",
    ]);
  return (
    <div className="utility">
      <div className="wrap">
        <a
          href={url(
            shop.ts.contact?.enabled === false ? "products" : "contact",
          )}
        >
          <MapPin />
          {shop.name}
        </a>
        {items.length > 0 && (
          <Rotate items={items} delay={6000} className="announcements">
            {([path, text], i) => (
              <a key={i} href={url(path)} className="bulletin">
                <span className="signal" aria-hidden="true" />
                <span>{text}</span>
                <ArrowRight />
              </a>
            )}
          </Rotate>
        )}
        {nl.business !== false && (
          <a href={url("business")}>
            <Building2 />
            Business sales
          </a>
        )}
        {nl.repairs !== false && (
          <a href={url("repairs")}>
            <Wrench />
            Repairs
          </a>
        )}
      </div>
    </div>
  );
}
export function Hero({ shop, url, categories }) {
  const h = shop.ts.hero || {},
    nl = shop.ts.newline || {};
  function category(pattern) {
    const c = categories.find((c) => pattern.test(c.name));
    return c ? "category/" + c.slug : "products";
  }
  function destination(key, fallback) {
    const target = nl[key];
    if (!target) return fallback;
    if (
      nl[target] === false ||
      shop.ts[target]?.enabled === false ||
      (target === "deals" && !shop.prices)
    )
      return "products";
    return resolveTarget(target, categories) ?? "products";
  }
  const slides = [
    [
      shop.tagline || "Laptop specialists",
      h.heading || "Your next laptop.",
      h.subheading ||
        "Tell us what you do and what you want to spend. We’ll help you find the right fit.",
      h.cta_label || "Explore laptops",
      destination("heroTarget", category(/laptop/i)),
      h.bg_image_url || "/themes/newline/laptop.webp",
    ],
    ...(nl.repairSlide === false || nl.repairs === false
      ? []
      : [
          [
            nl.repairSlideLabel || "Service centre",
            nl.repairSlideTitle ||
              nl.repairTitle ||
              "Repair before you replace.",
            nl.repairSlideCopy ||
              nl.repairCopy ||
              "From slow startups to charging issues, talk to our team.",
            nl.repairButton || "Get repair help",
            "repairs",
            nl.repairImage || "/themes/newline/repair.webp",
          ],
        ]),
    [
      nl.gamingLabel || "Gaming desktops",
      nl.gamingTitle || "Built for game night.",
      nl.gamingCopy ||
        "Explore complete PCs for smooth frame rates and sharper detail.",
      nl.gamingButton || "Shop gaming PCs",
      destination("gamingTarget", category(/desktop|gaming pc/i)),
      nl.gamingImage || "/themes/newline/hero.webp",
    ],
  ];
  if (nl.gaming === false) slides.pop();
  return (
    <Rotate className="showcase" items={slides} delay={8000}>
      {([label, title, copy, cta, path, image], i, move) => {
        const words = title.trim().split(" "),
          cut = Math.ceil(words.length / 2);
        return (
          <section className="hero" aria-label="Featured collections">
            {slides.length > 1 && (
              <span className="slide-count" aria-hidden="true">
                {String(i + 1).padStart(2, "0")} /{" "}
                {String(slides.length).padStart(2, "0")}
              </span>
            )}
            <div
              key={image}
              className="scene"
              style={{ backgroundImage: "url(" + JSON.stringify(image) + ")" }}
            />
            <div className="copy" key={i}>
              <div className="kicker">{label}</div>
              <h1>
                {words.slice(0, cut).join(" ")}
                <br />
                <em>{words.slice(cut).join(" ")}</em>
              </h1>
              <p>{copy}</p>
              <a href={url(path)} className="primary">
                {cta}
                <ArrowRight />
              </a>
            </div>
            <div className="slider row">
              <div>
                {slides.map(([label], n) => (
                  <button
                    key={n}
                    aria-label={label}
                    aria-pressed={i === n}
                    onClick={() => move(n)}
                  />
                ))}
              </div>
              <div>
                <button aria-label="Previous slide" onClick={() => move(i - 1)}>
                  <ChevronLeft />
                </button>
                <button aria-label="Next slide" onClick={() => move(i + 1)}>
                  <ChevronRight />
                </button>
              </div>
            </div>
          </section>
        );
      }}
    </Rotate>
  );
}
export function Guidance({ shop }) {
  const nl = shop.ts.newline || {};
  return (
    <section className="guidance">
      <div>
        <div className="kicker">{nl.adviceLabel || shop.name}</div>
        <h2>{nl.adviceTitle || "Good advice. Fair prices."}</h2>
      </div>
      <p>
        {nl.advice ||
          "Buying a laptop for lectures, design work or gaming? We’ll compare features, explain prices and help you stay within budget."}
      </p>
      {shop.phone && (
        <a className="talk" href={"tel:" + shop.phone}>
          <Phone />
          <span>
            {nl.callLabel || "Call for more info"}
            <strong>{shop.phone}</strong>
          </span>
        </a>
      )}
    </section>
  );
}
export function Story({ shop, url, business = false, full = false }) {
  const n = shop.ts.newline || {};
  if (business ? n.business === false : n.repairs === false) return null;
  if (business)
    return (
      <section
        className="office"
        style={
          n.officeImage
            ? { "--office-image": "url(" + JSON.stringify(n.officeImage) + ")" }
            : undefined
        }
      >
        <div className="kicker">
          {n.officeLabel || shop.name + " for business"}
        </div>
        <h2>{n.officeTitle || "Equip your team."}</h2>
        <p>
          {n.officeCopy ||
            "From a single workstation to a full office rollout, tell us what your team needs. We’ll help you choose hardware and prepare a quote."}
        </p>
        <a className="primary" href={full ? "#customer" : url("business")}>
          {n.officeButton || "Request a quote"} <ArrowRight />
        </a>
      </section>
    );
  return (
    <section className="story">
      <img
        loading="lazy"
        src={n.repairImage || "/themes/newline/repair.webp"}
        alt="Laptop repair"
      />
      <div>
        <div className="kicker">{n.repairLabel || "Computer repairs"}</div>
        <h2>{n.repairTitle || "Does it need fixing or replacing?"}</h2>
        <p>
          {n.repairCopy ||
            "A storage upgrade may be all a slow laptop needs. Bring us your device and we’ll explain the repair options and costs."}
        </p>
        <div className="choices">
          <a className="primary" href={full ? "#customer" : url("repairs")}>
            {n.repairButton || "Get repair help"} <ArrowRight />
          </a>
          {shop.phone && (
            <a href={"tel:" + shop.phone}>
              <Phone />
              Call for advice
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
export function Brands({ brands, url, full, heading }) {
  const rail = useRef();
  if (!brands.length)
    return full ? (
      <h2>Brands will appear here as products are added.</h2>
    ) : null;
  function slide(d) {
    rail.current.scrollBy({
      left: d * rail.current.clientWidth * 0.8,
      behavior: "smooth",
    });
  }
  return (
    <section className={"brands " + (full ? "allbrands" : "group")}>
      <div className="row">
        <h2>{heading || "Explore brands"}</h2>
        {!full && (
          <div className="rail-actions">
            <a className="link" href={url("brands")}>
              All brands <ArrowRight />
            </a>
            <button aria-label="Previous brands" onClick={() => slide(-1)}>
              <ChevronLeft />
            </button>
            <button aria-label="More brands" onClick={() => slide(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      <div className="logos" ref={rail}>
        {brands.map((b) => (
          <a key={b.id} href={url("products?brand=" + b.id)}>
            {b.logo_url ? (
              <img alt={b.name} src={b.logo_url} />
            ) : (
              <strong>{b.name}</strong>
            )}
            {full && (
              <small>
                {b.name}
                <ArrowUpRight />
              </small>
            )}
          </a>
        ))}
      </div>
    </section>
  );
}
export function Feedback({ shop, url }) {
  const [index, set] = useState(0);
  const items = (shop.ts.newline?.reviews || []).filter(
      (r) => r.name && r.quote,
    ),
    r = items[index];
  if (!r && shop.ts.contact?.enabled === false) return null;
  return (
    <section className="feedback">
      <Quote />
      <div className="kicker">
        {shop.ts.newline?.reviewHeading || "Customer reviews"}
      </div>
      {r ? (
        <figure key={index}>
          {Number(r.rating) > 0 && (
            <div className="stars">
              {"★".repeat(Math.min(5, Number(r.rating)))}
            </div>
          )}
          <blockquote>“{r.quote}”</blockquote>
          <figcaption>{r.name}</figcaption>
        </figure>
      ) : (
        <h2>{shop.ts.newline?.reviewPrompt || "How was your visit?"}</h2>
      )}
      {items.length > 1 && (
        <div className="pager">
          <button
            aria-label="Previous review"
            onClick={() => set((index + items.length - 1) % items.length)}
          >
            <ChevronLeft />
          </button>
          {index + 1} / {items.length}
          <button
            aria-label="Next review"
            onClick={() => set((index + 1) % items.length)}
          >
            <ChevronRight />
          </button>
        </div>
      )}
      {shop.ts.contact?.enabled !== false && (
        <a className="link" href={url("contact")}>
          Share feedback <ArrowUpRight />
        </a>
      )}
    </section>
  );
}
export function Info({ page, shop, url }) {
  const [heading, ...parts] = infoPages(shop)[page],
    about = shop.ts.about || {},
    n = shop.ts.newline || {};
  const body =
    page === "about" ? about.body || shop.description : n[page + "Text"];
  const sections = body
    ? body
        .split(/\n\s*\n/)
        .filter(Boolean)
        .map((t) => {
          const [h, ...lines] = t.split("\n");
          return lines.length ? [h, lines.join("\n")] : ["", h];
        })
    : parts;
  const image =
    (page === "about" && about.image_url) ||
    "/themes/newline/" +
      (["returns", "faq"].includes(page)
        ? "repair"
        : page === "delivery"
          ? "laptop"
          : "office") +
      ".webp";
  return (
    <>
      <section
        className="pageIntro"
        style={{ "--photo": "url(" + JSON.stringify(image) + ")" }}
      >
        <div className="kicker">{shop.name}</div>
        <h1>
          {page === "about" ? about.title || "About " + shop.name : heading}
        </h1>
      </section>
      <div className="reading">
        <div>
          {sections.map(([h, p], i) =>
            page === "faq" && h ? (
              <details key={i}>
                <summary>
                  {h}
                  <Plus />
                </summary>
                <p>{p}</p>
              </details>
            ) : (
              <section key={i}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h2>{h.replace(/^0\d +/, "")}</h2>
                  <p>{p}</p>
                </div>
              </section>
            ),
          )}
        </div>
        <aside>
          <h3>Talk to our team</h3>
          <Details shop={shop} />
          <a className="link" href={url("products")}>
            Shop all products <ArrowRight />
          </a>
        </aside>
      </div>
      {page === "about" && <Story shop={shop} url={url} />}
    </>
  );
}
