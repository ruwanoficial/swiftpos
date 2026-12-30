import { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Menu,
  MessageCircle,
  Pause,
  Phone,
  Play,
  Search,
  ShoppingBag,
  Store,
  UserRound,
  Clock,
  Package,
  Bookmark,
  Layers,
} from "lucide-react";
import Atelier from "./Atelier";
import { pages } from "./signal.mjs";
import { art, defaults } from "./haven.mjs";
import "./haven.css";

function Header({ shop, name, url, links, count, drawer, products }) {
  const [query, search] = useState("");
  const [active, open] = useState(false);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const hits =
    active && query.trim()
      ? products
          .filter((p) => {
            const text = [p.name, p.sku, ...p.variants.map((v) => v.name)]
              .join(" ")
              .toLowerCase();
            return terms.every((word) => text.includes(word));
          })
          .slice(0, 5)
      : [];
  return (
    <header className="hv-header">
      <div className="hv-top hv-container">
        <button
          className="hv-menu"
          aria-label="Open menu"
          onClick={() => drawer.current.showModal()}
        >
          <Menu />
        </button>
        <a className="hv-logo" href={url("")}>
          {name}
        </a>
        <form
          role="search"
          action={url("products")}
          onFocus={() => open(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) open(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") open(false);
          }}
        >
          <Search />
          <input
            name="q"
            aria-label="Search products"
            autoComplete="off"
            placeholder="Search products or item codes"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              open(true);
            }}
            type="search"
          />
          <button aria-label="Search">
            <ArrowRight />
          </button>
          {active && query.trim() && (
            <div className="hv-results">
              {hits.map((p) => (
                <a
                  key={p.id}
                  href={url("products/" + encodeURIComponent(p.slug))}
                >
                  {p.images[0] && <img src={p.images[0]} alt="" />}
                  <span>{p.name}</span>
                  <ArrowUpRight />
                </a>
              ))}
              <button type="submit">
                Search all products for “{query.trim()}”
              </button>
            </div>
          )}
        </form>
        <div className="hv-tools">
          <a href={url("account")} aria-label="My account">
            <UserRound />
            <span>Account</span>
          </a>
          <a href={url("wishlist")} aria-label="Saved items">
            <Heart />
          </a>
          <a href={url("cart")} aria-label={"Bag, " + count + " items"}>
            <ShoppingBag />
            <b>{count}</b>
          </a>
        </div>
      </div>
      <nav className="hv-container">
        {links}
        {shop.phone && (
          <a href={"tel:" + shop.phone}>
            <Phone />
            {shop.phone}
          </a>
        )}
      </nav>
    </header>
  );
}
const options = (p) => (p.variants.length ? p.variants : [p]);
const deal = (p) => options(p).some((v) => v.old > v.price && v.max);
function Hero({ a, photos, href, url, copy, newArrivals }) {
  const [second, slide] = useState(false),
    [paused, pause] = useState(false);
  const enabled = a.slider !== false;
  useEffect(() => {
    if (
      !enabled ||
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = setInterval(() => slide((old) => !old), 7500);
    return () => clearInterval(timer);
  }, [paused, enabled]);
  const k = second && enabled ? "2" : "";
  const target = a["target" + k];
  function flip() {
    pause(true);
    slide((old) => !old);
  }
  return (
    <section
      className="hv-hero"
      aria-label="Shop highlights"
      onFocus={(e) => {
        if (e.target.tagName === "A") pause(true);
      }}
    >
      <div className="hv-stage">
        <div className="hv-copy" key={"text" + k}>
          <small className="hv-tag">{copy("tag" + k)}</small>
          <h1>{copy("title" + k)}</h1>
          <p>{copy("intro" + k)}</p>
          <a
            className="hv-button"
            href={
              target
                ? href(target)
                : k && newArrivals
                  ? "#haven-new"
                  : url("products")
            }
          >
            {copy("cta" + k)}
            <ArrowRight />
          </a>
        </div>
        <div className="hv-visual">
          <img
            key={k}
            fetchPriority="high"
            src={a["image" + k] || photos[k ? 1 : 0] || art}
            alt=""
          />
          {enabled && (
            <div className="hv-controls">
              <button aria-label="Previous slide" onClick={flip}>
                <ChevronLeft />
              </button>
              <span>{k ? 2 : 1} / 2</span>
              <button aria-label="Next slide" onClick={flip}>
                <ChevronRight />
              </button>
              <button
                aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                onClick={() => pause((v) => !v)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
function Home({
  a,
  grid,
  brands = [],
  sections,
  products,
  picks,
  categories,
  url,
  href,
  shop,
  digits,
  allowed,
}) {
  const copy = (k) => a[k]?.trim() || defaults[k];
  const photos =
    a.autoPhotos === false
      ? []
      : [
          ...new Set(
            [...picks, ...products].map((p) => p.images[0]).filter(Boolean),
          ),
        ];
  const [group, choose] = useState(""),
    [limit, setLimit] = useState("");
  const selected = categories.find((c) => c.id === group);
  const visible = products.filter(
    (p) =>
      (!selected || p.category === selected.id) &&
      (!limit ||
        options(p).some(
          (v) => v.price != null && v.price <= Number(limit) && v.max,
        )),
  );
  const filtered = !!(selected || limit);
  const list = filtered
    ? visible.map((p) =>
        limit && p.variants.length
          ? {
              ...p,
              variants: p.variants.filter(
                (v) => v.max && v.price <= Number(limit),
              ),
            }
          : p,
      )
    : picks.length
      ? picks
      : products.length > 4 && sections.show_new_arrivals !== false
        ? [...products.slice(4), ...products.slice(0, 4)]
        : products;
  const [amount, more] = useState(5);
  const reviews = (a.reviews || "")
    .split("\n")
    .map((s) => s.split("|").map((x) => x.trim()))
    .filter(([name, body]) => name && body);
  const contact = shop.ts.contact || {};
  const stocked = new Set(products.map((p) => p.brand));
  const labels = brands.filter((b) => stocked.has(b.id));
  const offers = shop.prices && products.some(deal);
  const arrivals = products.slice(0, 4);
  const latest =
    sections.show_new_arrivals !== false &&
    products.length > 0 &&
    (sections.show_featured === false ||
      filtered ||
      arrivals.some((p) => !list.slice(0, amount).includes(p)));
  const feature = sections.show_featured !== false && products.length > 0;
  const departments =
    sections.show_categories !== false && categories.length > 0;
  const support = digits
    ? "https://wa.me/" + digits
    : shop.phone
      ? "tel:" + shop.phone
      : allowed("contact")
        ? url("contact")
        : null;
  return (
    <>
      <div className="hv-container hv-front">
        {departments && (
          <nav aria-label="Departments" className="hv-depts">
            <h2>
              <Layers />
              {copy("collections")}
            </h2>
            <div className="hv-cats">
              {categories.map((c) => {
                const group = products.filter((p) => p.category === c.id);
                const image =
                  c.image_url || group.find((p) => p.images[0])?.images[0];
                return (
                  <a href={href("category:" + c.id)} key={c.id}>
                    {image ? (
                      <img loading="lazy" alt="" src={image} />
                    ) : (
                      <Store />
                    )}
                    <span>{c.name}</span>
                    <ChevronRight />
                  </a>
                );
              })}
            </div>
            <a className="hv-all" href={url("products")}>
              View all products <ArrowRight />
            </a>
          </nav>
        )}
        {a.heroVisible !== false && (
          <Hero
            {...{ a, href, url, copy }}
            photos={shop.sample ? [art, ...photos] : photos}
            newArrivals={latest}
          />
        )}
      </div>
      <div className="hv-band hv-container">
        {[
          [Layers, "Browse the range", "products"],
          [Bookmark, "Save for later", "wishlist"],
          shop.orders
            ? [Package, "Track your order", "account"]
            : [UserRound, "My account", "account"],
        ].map(([Icon, text, path]) => (
          <a key={path} href={url(path)}>
            <Icon />
            {text}
            <ArrowUpRight />
          </a>
        ))}
      </div>
      {feature && (
        <section className="hv-section hv-container">
          <div className="hv-heading">
            <h2>{filtered ? visible.length + " matches" : copy("featured")}</h2>
            {a.budget !== false && shop.prices && (
              <label className="hv-limit">
                {copy("budgetHeading")}
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder={"Max " + shop.currency}
                  min="0"
                  value={limit}
                  onChange={(e) => {
                    setLimit(e.target.value);
                    more(5);
                  }}
                />
              </label>
            )}
          </div>
          {departments && (
            <div className="hv-tabs">
              <button
                aria-pressed={!selected}
                onClick={() => {
                  choose("");
                  more(5);
                }}
              >
                All
              </button>
              {categories
                .filter((c) => products.some((p) => p.category === c.id))
                .map((c) => (
                  <button
                    key={c.id}
                    aria-pressed={group === c.id}
                    onClick={() => {
                      choose(c.id);
                      more(5);
                    }}
                  >
                    {c.name}
                  </button>
                ))}
            </div>
          )}
          {list.length ? (
            grid(list.slice(0, amount))
          ) : (
            <p>Try a different category or increase your budget.</p>
          )}
          <div className="hv-more">
            {filtered && (
              <button
                onClick={() => {
                  choose("");
                  setLimit("");
                  more(5);
                }}
              >
                Clear filters
              </button>
            )}
            {list.length > amount ? (
              <button onClick={() => more((n) => n + 5)}>
                Show more <ArrowRight />
              </button>
            ) : (
              <a href={url("products")}>
                All products <ArrowRight />
              </a>
            )}
          </div>
        </section>
      )}
      {a.promos !== false && (
        <div className="hv-spot hv-container">
          {["", "2"].map((k, i) => {
            const target = a["link" + k];
            const showDeals = !target && !i && offers && allowed("deals");
            return (
              <a
                key={k}
                href={
                  target ? href(target) : url(showDeals ? "deals" : "products")
                }
              >
                <div>
                  <small className="hv-tag">
                    {showDeals ? "Special prices" : i ? "Explore" : "Spotlight"}
                  </small>
                  <h2>
                    {!a.promo && !i && !showDeals
                      ? "Featured range"
                      : copy("promo" + k)}
                  </h2>
                  <ArrowRight />
                </div>
                <img
                  loading="lazy"
                  src={a["banner" + k] || photos[i + 2] || art}
                  alt=""
                />
              </a>
            );
          })}
        </div>
      )}
      {latest && (
        <section className="hv-section hv-container" id="haven-new">
          <div className="hv-heading">
            <h2>{copy("latest")}</h2>
            <a href={url("products")}>
              Shop all <ArrowRight />
            </a>
          </div>
          {grid(products.slice(0, 4))}
        </section>
      )}
      {!products.length && (
        <section className="hv-section hv-container">
          <h2>Our shelves are being updated</h2>
          <p>Check back soon or ask the team about an item.</p>
        </section>
      )}
      {a.brands !== false && labels.length > 0 && (
        <section className="hv-section hv-container">
          <h2>{a.brandTitle || "Shop by brand"}</h2>
          <div className="hv-brands">
            {labels.map((b) => (
              <a
                key={b.id}
                href={url("products") + "?brand=" + encodeURIComponent(b.id)}
              >
                {b.logo_url ? (
                  <img loading="lazy" src={b.logo_url} alt={b.name} />
                ) : (
                  b.name
                )}
              </a>
            ))}
          </div>
        </section>
      )}
      {reviews.length > 0 && (
        <section className="hv-section hv-container">
          <h2>{copy("voices")}</h2>
          <div className="hv-reviews">
            {reviews.map(([n, t], i) => (
              <blockquote key={i}>
                “{t}”<cite>{n}</cite>
              </blockquote>
            ))}
          </div>
        </section>
      )}
      {a.support !== false && (
        <section className="hv-visit hv-container">
          <div>
            <small className="hv-tag">{shop.name}</small>
            <h2>{copy("help")}</h2>
            <p>{copy("body")}</p>
            {support && (
              <a className="hv-button" href={support}>
                {digits ? <MessageCircle /> : <ArrowRight />}
                {digits ? "WhatsApp us" : shop.phone ? "Call us" : "Contact us"}
              </a>
            )}
          </div>
          <div>
            <h3>{copy("visit")}</h3>
            {shop.address && (
              <p>
                <MapPin />
                {shop.address}
              </p>
            )}
            {contact.hours && (
              <p>
                <Clock />
                {contact.hours}
              </p>
            )}
            {shop.phone && (
              <a href={"tel:" + shop.phone}>
                <Phone />
                {shop.phone}
              </a>
            )}
            {allowed("contact") && (
              <a href={url("contact")}>
                Contact details <ArrowUpRight />
              </a>
            )}
            {allowed("about") && (
              <a href={url("about")}>
                About us <ArrowUpRight />
              </a>
            )}
          </div>
        </section>
      )}
    </>
  );
}
function Details({ a, p }) {
  return (
    <div className="hv-note">
      {p.sku && <p>Item code · {p.sku}</p>}
      {p.warranty && <p>{p.warranty}</p>}
      <p>{a.note || defaults.note}</p>
    </div>
  );
}
function info(page, parts, shop) {
  if (!shop.orders && page === "delivery")
    parts.splice(
      0,
      parts.length,
      [
        "Ask about availability",
        "Include the product name and quantity so we can check our shelves.",
      ],
      [
        "Arrange collection or delivery",
        "Ask our team which options are available for your area and confirm any fees before you pay.",
      ],
    );
  if (!shop.orders && page === "faq")
    parts.splice(0, 3, [
      "How can I buy something?",
      "Contact the shop with your shortlist to confirm pricing and arrange your purchase.",
    ]);
  if (!shop.orders && page === "terms")
    parts.splice(
      0,
      parts.length,
      [
        "Product information",
        "Check price, stock and the available options with the shop before purchase.",
      ],
      [
        "Your purchase",
        "Confirm payment and collection arrangements directly with us.",
      ],
    );

  if (shop.orders && page === "terms")
    parts[3] = [
      "Choosing an item",
      "Check the quantity, price and selected options before placing your order. Contact us if an item needs a particular size or finish.",
    ];
  if (page === "returns")
    parts.splice(
      0,
      parts.length,
      [
        "Contact us first",
        "Share your order reference, a description of the issue and photos if relevant.",
      ],
      [
        "Keep the packaging",
        "Keep your receipt, the item and its original packaging until you hear from us.",
      ],
      [
        "Next steps",
        "Ask the shop about eligibility, return arrangements and costs before sending anything back.",
      ],
    );
  if (page === "faq")
    parts.unshift([
      "How can I check availability?",
      "Check the item page or contact us with its name and the option you need.",
    ]);
}
const theme = {
  id: "haven",
  Header,
  Home,
  Details,
  pages,
  info,
  ink: "#142b4f",
  about: defaults.footer,
  announcement: "Browse our products · Contact us for stock enquiries",
};
export default function Haven(props) {
  return <Atelier {...props} theme={theme} />;
}
