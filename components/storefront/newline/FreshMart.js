import { campaigns, kitchen, spotlight } from "./marketCampaigns";
import { departmentIcon } from "@/components/DepartmentIcon";
import { useState, useEffect } from "react";
import {
  ShoppingBasket,
  Leaf,
  Phone,
  Mail,
  MessageCircle,
  ArrowRight,
  Search,
  ListChecks,
  MapPin,
  Store,
  Tag,
  Home,
  Plus,
  Minus,
  Trash2,
  Printer,
  Share2,
  Clock,
  PackageCheck,
  ChevronRight,
} from "lucide-react";
import { eligible } from "./market.mjs";
import MarketAccount from "./MarketAccount";
import "./market.css";
const cover = "/themes/freshmart/market.webp";
const options = (p) => (p.variants.length ? p.variants : [p]);
const split = (s) =>
  (s || "")
    .split("\n")
    .map((x) => x.split("|"))
    .filter(([k, v]) => k && v);
export default function FreshMart({
  shop,
  url,
  page,
  products,
  categories,
  brands,
  currentId,
  money,
  SocialIcon,
  preview,
}) {
  const f = shop.ts.freshmart || {},
    sections = shop.ts.sections || {},
    pickup = preview ? f.pickup && shop.prices : shop.pickupEnabled;
  const [list, save] = useState({}),
    [loaded, ready] = useState(false),
    [query, search] = useState(""),
    [brand, filter] = useState(""),
    [chosen, pick] = useState({}),
    [limit, more] = useState(24),
    [second, slide] = useState(false),
    [message, tell] = useState("");
  const [paused, pause] = useState(false);
  useEffect(() => {
    if (
      page !== "home" ||
      paused ||
      preview ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = setInterval(() => slide((v) => !v), 8000);
    return () => clearInterval(timer);
  }, [page, paused, preview]);
  const key = "market:list:" + shop.id;
  useEffect(() => {
    if (preview) return;
    try {
      save(JSON.parse(localStorage.getItem(key) || "{}") || {});
    } catch {}
    const params = new URLSearchParams(location.search);
    search(params.get("q") || "");
    filter(params.get("brand") || "");
    ready(true);
  }, [key, preview]);
  useEffect(() => {
    if (loaded && !preview)
      try {
        localStorage.setItem(key, JSON.stringify(list));
      } catch {
        tell("Storage unavailable. Keep this tab open.");
      }
  }, [list, loaded, preview, key]);
  const cat = (c) => url("category/" + encodeURIComponent(c.slug)),
    detail = (p) => url("products/" + encodeURIComponent(p.slug));
  const all = products.filter(
    (p) => !f.hideSold || options(p).some((v) => v.max > 0),
  );
  const sale = (v) => shop.prices && v.old > v.price;
  const deals = all.filter((p) => options(p).some((v) => v.max && sale(v)));
  const lines = products
    .flatMap((p) =>
      options(p)
        .filter((v) => list[v.id]?.qty)
        .map((v) => ({
          p,
          v,
          label: p.name + (v !== p ? " · " + v.name : ""),
          ...list[v.id],
        })),
    )
    .sort((a, b) => Number(!!a.done) - Number(!!b.done));
  const pack = lines.filter(
    (x) => pickup && eligible(f, x.p) && !x.done && x.qty <= x.v.max,
  );
  const sum = lines.reduce((n, x) => n + x.qty * x.v.price, 0),
    savings = lines.reduce(
      (n, x) => n + x.qty * Math.max(0, x.v.old - x.v.price),
      0,
    );
  function update(id, qty, done = false) {
    save((old) => {
      const next = { ...old };
      if (qty > 0) next[id] = { qty, done };
      else delete next[id];
      return next;
    });
  }
  function step(v) {
    const n = list[v.id]?.qty || 0;
    return n ? (
      <span className="fm-step">
        <button aria-label="Decrease" onClick={() => update(v.id, n - 1)}>
          <Minus />
        </button>
        {n}
        <button
          aria-label="Increase"
          disabled={n >= 999}
          onClick={() => update(v.id, n + 1)}
        >
          <Plus />
        </button>
      </span>
    ) : (
      <button disabled={!v.max || preview} onClick={() => update(v.id, 1)}>
        <Plus />
        Add to list
      </button>
    );
  }
  function card(p, offer = false, full = false) {
    const opts = options(p),
      v =
        opts.find((x) => x.id === chosen[p.id]) ||
        opts.find((x) => x.max && (!offer || sale(x))) ||
        opts.find((x) => x.max) ||
        opts[0];
    return (
      <article className={full ? "fm-detail" : "fm-card"} key={p.id}>
        <a className="fm-img" href={detail(p)}>
          {p.images[0] ? (
            <img loading="lazy" src={p.images[0]} alt={p.name} />
          ) : (
            <ShoppingBasket />
          )}
          {sale(v) && <em>Save {money(v.old - v.price)}</em>}
        </a>
        <div>
          <small>
            {brands.find((b) => b.id === p.brand)?.name ||
              categories.find((c) => c.id === p.category)?.name}
          </small>
          {full ? (
            <h1>{p.name}</h1>
          ) : (
            <h3>
              <a href={detail(p)}>{p.name}</a>
            </h3>
          )}
          {p.variants.length > 0 && (
            <select
              aria-label={p.name + " option"}
              value={v.id}
              onChange={(e) => pick({ ...chosen, [p.id]: e.target.value })}
            >
              {opts.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          )}
          {shop.prices && (
            <strong>
              {money(v.price)} {sale(v) && <s>{money(v.old)}</s>}
            </strong>
          )}
          {!f.hideStock && (
            <small>
              {!v.max
                ? "Currently unavailable"
                : v.max <= 3
                  ? "Limited stock"
                  : "Available in store"}
            </small>
          )}
          {pickup && (
            <small>
              {eligible(f, p) ? "Available for pickup" : "Choose in store"}
            </small>
          )}
          {step(v)}
          {full && (
            <>
              <p>{p.description}</p>
              <a href={directions}>Visit our store →</a>
              {wa && (
                <a
                  href={
                    wa +
                    "?text=" +
                    encodeURIComponent(
                      "Is " +
                        p.name +
                        (v !== p ? " " + v.name : "") +
                        " available?",
                    )
                  }
                >
                  Check availability on WhatsApp →
                </a>
              )}
            </>
          )}
        </div>
      </article>
    );
  }
  function group(title, items, path = "products") {
    return (
      items.length > 0 && (
        <section className="fm-band">
          <div className="fm-row">
            <h2>{title}</h2>
            <a href={url(path)}>
              See all <ArrowRight />
            </a>
          </div>
          <div className="fm-grid">
            {items.slice(0, 5).map((p) => card(p, path === "deals"))}
          </div>
        </section>
      )
    );
  }
  const directions = /^https:\/\//.test(shop.ts.contact?.maps_url)
    ? shop.ts.contact.maps_url
    : "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(
        shop.ts.contact?.map_query || shop.address || shop.name,
      );
  const wa = shop.whatsapp
    ? "https://wa.me/" + shop.whatsapp.replace(/\D/g, "").replace(/^0/, "94")
    : "";
  const visit = (
    <section className="fm-visit" id="visit">
      <div>
        <small>Plan your visit</small>
        <h2>{shop.name}</h2>
        <p>{shop.address}</p>
        <p>{shop.ts.contact?.hours}</p>
        <p>{f.facilities}</p>
        <a className="fm-go" href={directions}>
          <MapPin />
          Get directions
        </a>
      </div>
      <div>
        <h3>Talk to our team</h3>
        {shop.phone && <a href={"tel:" + shop.phone}>{shop.phone}</a>}
        {shop.email && <a href={"mailto:" + shop.email}>{shop.email}</a>}
        {wa && <a href={wa}>Message us on WhatsApp →</a>}
      </div>
    </section>
  );
  const recipe = all.filter((p) => f.ingredients?.[p.id]);
  const flyer = f.flyer &&
    (!f.until || Date.now() < Date.parse(f.until + "T23:59:59+05:30")) && (
      <section className="fm-band">
        <h2>This week’s leaflet</h2>
        <a href={f.flyer} target="_blank" rel="noreferrer">
          <img
            className="fm-flyer"
            src={f.flyer}
            alt="Open promotional leaflet"
          />
        </a>
      </section>
    );
  const reviews = split(f.reviews);
  const labels = brands.filter((b) => all.some((p) => p.brand === b.id));
  const departments = (
    <div className="fm-cats fm-departments">
      {categories.map((c) => {
        const img = c.image_url || departmentIcon(c.name);
        return (
          <a key={c.id} href={cat(c)}>
            <img src={img} alt="" loading="lazy" />
            {c.name}
          </a>
        );
      })}
    </div>
  );

  const activePromos = campaigns.filter(
    ({ key }) =>
      !f[key + "Hidden"] &&
      (!f[key + "Until"] ||
        Date.now() < Date.parse(f[key + "Until"] + "T23:59:59+05:30")),
  );
  const starter =
    !f.recipe &&
    !f.dish &&
    !f.method &&
    !Object.values(f.ingredients || {}).some(Boolean);
  const hero = (
    <>
      <section
        className="fm-hero"
        style={{
          backgroundImage:
            "url(" + JSON.stringify((second ? f.other : f.hero) || cover) + ")",
        }}
      >
        <small>
          <Leaf />{" "}
          {second ? "Shopping made simple" : "Your neighbourhood market"}
        </small>
        <h1>
          {second
            ? f.second || "One list. One easy shop."
            : f.headline || "Fresh finds for every day."}
        </h1>
        <p>
          {second
            ? f.caption || "Save the essentials and check them off in store."
            : f.intro || "Explore our shelves and plan your next shop."}
        </p>
        <a className="fm-go" href={url(second ? "wishlist" : "products")}>
          {second ? "My shopping list" : "Browse groceries"} <ArrowRight />
        </a>
        <button className="fm-pause" onClick={() => pause(!paused)}>
          {paused ? "Play" : "Pause"}
        </button>
        <button
          className="fm-next"
          aria-label="Next campaign"
          onClick={() => slide(!second)}
        >
          {second ? "02" : "01"} / 02 <ChevronRight />
        </button>
      </section>
      <div className="fm-perks">
        <a href={url("products")}>
          <ShoppingBasket />
          Browse the aisles
        </a>
        <a href={url("deals")}>
          <Tag />
          In-store specials
        </a>
        <a href={url("wishlist")}>
          <ListChecks />
          Build your list
        </a>
        <a href={directions}>
          <Store />
          Visit the store
        </a>
      </div>
      {categories.length > 0 && sections.show_categories !== false && (
        <section className="fm-band">
          <h2>Shop by department</h2>
          {departments}
        </section>
      )}

      {activePromos.length > 0 && (
        <section className="fm-campaigns" aria-label="Featured promotions">
          {activePromos.map(({ key, label, title, copy, button, target }) => {
            const dest = f[key + "Target"] || target;
            const department = categories.find((c) => c.id === dest);
            const link = department
              ? cat(department)
              : url(
                  ["products", "wishlist", "deals", "brands"].includes(dest)
                    ? dest
                    : "products",
                );
            return (
              <a key={key} className={"fm-ad fm-" + key} href={link}>
                <img
                  loading="lazy"
                  src={f[key + "Photo"] || "/themes/freshmart/" + key + ".webp"}
                  alt=""
                />
                <div>
                  <small>{f[key + "Label"] || label}</small>
                  <h2>{f[key + "Title"] || title}</h2>
                  <p>{f[key + "Copy"] || copy}</p>
                  <span>
                    {f[key + "Button"] || button} <ArrowRight />
                  </span>
                </div>
              </a>
            );
          })}
        </section>
      )}
      {group(f.specials || "Weekly specials", deals, "deals")}
      {pickup && (
        <section className="fm-promo">
          <PackageCheck />
          <div>
            <h2>We pack. You pick.</h2>
            <p>
              Request pickup for packaged essentials. Choose fresh items
              yourself and pay together at the counter.
            </p>
          </div>
          <a className="fm-go" href={url("account")}>
            My pickups →
          </a>
        </section>
      )}
      {sections.show_featured !== false &&
        group(
          f.featured || "Everyday essentials",
          all.filter((p) => p.featured),
        )}
      {f.freshCategory &&
        group(
          f.produceTitle || "Fresh from the market",
          all.filter((p) => p.category === f.freshCategory),
          "category/" +
            encodeURIComponent(
              categories.find((c) => c.id === f.freshCategory)?.slug || "",
            ),
        )}
      {flyer}
      {!f.hideSpotlight && (
        <section className="fm-spotlight">
          <ListChecks />
          <div>
            <h2>{f.listTitle || spotlight.title}</h2>
            <p>{f.listCopy || spotlight.copy}</p>
          </div>
          <a className="fm-go" href={url("wishlist")}>
            My shopping list <ArrowRight />
          </a>
        </section>
      )}
      {sections.show_new_arrivals !== false &&
        group(f.latest || "New on our shelves", all)}
      {!f.hideRecipe && (f.recipe || starter) && (
        <section className="fm-promo fm-kitchen">
          {(f.dish || starter) && (
            <img
              loading="lazy"
              src={f.dish || "/themes/freshmart/salad.webp"}
              alt=""
            />
          )}
          <div>
            <small>
              From our kitchen {starter && " · 10 minutes · Serves 2"}
            </small>
            <h2>{f.recipe || kitchen.recipe}</h2>
            <p>{starter ? kitchen.method : f.method}</p>
            {starter && (
              <a className="fm-go" href={url("products")}>
                Find ingredients <ArrowRight />
              </a>
            )}
            <p>{recipe.map((p) => p.name).join(", ")}</p>
            {!!recipe.length && (
              <button
                onClick={() => {
                  for (const p of recipe) {
                    const v = options(p).find((x) => x.max);
                    if (v) update(v.id, list[v.id]?.qty || 1);
                  }
                  tell("Available ingredients added to your list.");
                }}
              >
                Add available ingredients
              </button>
            )}
          </div>
        </section>
      )}
      {reviews.length > 0 && (
        <section className="fm-band">
          <h2>Our neighbours say</h2>
          <div className="fm-reviews">
            {reviews.map(([name, quote], i) => (
              <blockquote key={i}>
                “{quote}”<small>{name}</small>
              </blockquote>
            ))}
          </div>
          {/^https:\/\//.test(f.reviewLink) && (
            <a href={f.reviewLink}>Write a review</a>
          )}
        </section>
      )}
      {labels.length > 0 && (
        <section className="fm-band">
          <h2>Brands we carry</h2>
          {brandLinks()}
        </section>
      )}
    </>
  );
  function brandLinks() {
    return (
      <div className="fm-cats">
        {labels.map((b) => (
          <a key={b.id} href={url("products?brand=" + b.id)}>
            {b.logo_url ? <img src={b.logo_url} alt={b.name} /> : b.name}
          </a>
        ))}
      </div>
    );
  }
  function shopping() {
    const text =
      lines
        .map((x) => (x.done ? "[x] " : "[ ] ") + x.qty + " × " + x.label)
        .join("\n") + (shop.prices ? "\nEstimated total " + money(sum) : "");
    return (
      <section className="fm-paper">
        <h1>My shopping list</h1>
        <p>
          {lines.filter((x) => x.done).length} of {lines.length} checked off ·
          Saved on this device
        </p>
        {lines.length === 0 && <a href={url("products")}>Find groceries →</a>}
        {["Pack for pickup", "Choose in store", "Checked off"].map(
          (title, i) => {
            const rows = lines.filter(
              (x) => (x.done ? 2 : pack.includes(x) ? 0 : 1) === i,
            );
            return (
              rows.length > 0 && (
                <section key={i}>
                  <h3>{title}</h3>
                  {rows.map((x) => (
                    <article className="fm-row" key={x.v.id}>
                      <label>
                        <input
                          type="checkbox"
                          checked={x.done}
                          onChange={() => update(x.v.id, x.qty, !x.done)}
                        />{" "}
                        {x.label}
                      </label>
                      {!x.done ? step(x.v) : "× " + x.qty}
                      {shop.prices && money(x.qty * x.v.price)}
                      <button
                        aria-label="Remove"
                        onClick={() => update(x.v.id, 0)}
                      >
                        <Trash2 />
                      </button>
                    </article>
                  ))}
                </section>
              )
            );
          },
        )}
        {shop.prices && (
          <>
            <h2>Estimated total · {money(sum)}</h2>
            <p>
              Estimated savings {money(savings)}. Prices and availability may
              change in store.
            </p>
          </>
        )}
        {pack.length > 0 && (
          <a href={url("account")} className="fm-go">
            Request pickup ·{" "}
            {money(pack.reduce((t, x) => t + x.v.price * x.qty, 0))}
          </a>
        )}
        <div className="fm-row">
          <a href={directions}>
            <MapPin />
            Directions
          </a>
          <a href={"https://wa.me/?text=" + encodeURIComponent(text)}>
            <Share2 />
            Share
          </a>
          <button onClick={() => window.print()}>
            <Printer />
            Print
          </button>
          <button
            onClick={() =>
              save(
                Object.fromEntries(
                  Object.entries(list).filter(([, x]) => !x.done),
                ),
              )
            }
          >
            Clear checked
          </button>
        </div>
      </section>
    );
  }
  function content() {
    if (page === "home") return hero;
    if (page === "account" && pickup)
      return <MarketAccount {...{ shop, f, pack, money, url }} />;
    if (["wishlist", "cart"].includes(page)) return shopping();
    if (page === "brands") return brandLinks();
    if (page === "contact")
      return (
        <section className="fm-band">
          <h1>Visit {shop.name}</h1>
          {(shop.ts.contact?.map_query || shop.address) && (
            <iframe
              style={{
                width: "100%",
                height: 360,
                borderRadius: 22,
                marginTop: 24,
              }}
              loading="lazy"
              title="Store location"
              src={
                "https://www.google.com/maps?q=" +
                encodeURIComponent(shop.ts.contact?.map_query || shop.address) +
                "&output=embed"
              }
            />
          )}
        </section>
      );
    if (page === "product") {
      const p = products.find((p) => p.id === currentId);
      return (
        p && (
          <>
            {card(p, false, true)}
            {group(
              "In the same aisle",
              all.filter((x) => x.category === p.category && p !== x),
            )}
          </>
        )
      );
    }
    if (["products", "category", "deals"].includes(page)) {
      const rows = (page === "deals" ? deals : all).filter(
        (p) =>
          (page !== "category" || p.category === currentId) &&
          (!brand || p.brand === brand) &&
          [
            p.name,
            p.sku,
            p.description,
            ...p.variants.map((v) => v.name),
            brands.find((b) => b.id === p.brand)?.name,
          ]
            .join(" ")
            .toLowerCase()
            .includes(query.toLowerCase()),
      );
      return (
        <section className="fm-band">
          <h1>
            {categories.find((c) => c.id === currentId)?.name ||
              (page === "deals" ? "In-store specials" : "All groceries")}
          </h1>
          {departments}
          <div className="fm-row">
            <input
              placeholder="Find groceries"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select
              value={brand}
              aria-label="Brand"
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All brands</option>
              {labels.map((b) => (
                <option value={b.id} key={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            {rows.length} products
          </div>
          <div className="fm-grid">
            {rows.slice(0, limit).map((p) => card(p, page === "deals"))}
          </div>
          {rows.length > limit && (
            <button onClick={() => more(limit + 24)}>Show more</button>
          )}
          {page === "deals" && flyer}
        </section>
      );
    }
    const [title, body] = {
      about: [
        shop.ts.about?.title || "Our market",
        shop.ts.about?.body ||
          shop.description ||
          "Explore our shelves online and choose your groceries in store.",
      ],
      terms: [
        "Terms of use",
        f.terms ||
          "Prices are estimates. Confirm availability and the final total at the counter.",
      ],
      privacy: [
        "Privacy",
        f.privacy ||
          "Shopping lists are stored in your browser." +
            (pickup
              ? " We use your account and contact details to prepare your pickup."
              : ""),
      ],
      returns: [
        "In-store returns",
        f.returns ||
          "Please contact us with your receipt and product details before bringing an item back.",
      ],
      faq: ["Common questions", ""],
    }[page] || ["Store pickup", "Pickup is currently unavailable."];
    return (
      <section className="fm-paper">
        <h1>{title}</h1>
        <p>{body}</p>
        {page === "faq" &&
          split(
            f.faq ||
              "How do I save a list?|Select Add to list on any product. Your list stays in this browser.\nWhere do I pay?|Pay at the supermarket counter.",
          ).map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
      </section>
    );
  }
  const nav = [
    ["", "Home", Home],
    ["products", "Browse", ShoppingBasket],
    ["deals", "Offers", Tag],
    ["wishlist", "List", ListChecks],
    ...(shop.ts.contact?.enabled === false
      ? []
      : [["contact", "Visit", MapPin]]),
  ];
  return (
    <div className="fm">
      <div className="fm-top">
        <Clock />
        {shop.announcement ||
          shop.ts.contact?.hours ||
          "Plan online · Shop in store"}
      </div>
      <header>
        <div className="fm-wrap">
          <a className="fm-logo" href={url()}>
            {shop.logo ? (
              <img alt={shop.name} src={shop.logo} />
            ) : (
              <>
                <Leaf />
                {shop.name}
              </>
            )}
          </a>
          <form action={url("products")}>
            <input
              name="q"
              placeholder="Search groceries, brands and more"
              aria-label="Search groceries"
            />
            <button aria-label="Search">
              <Search />
            </button>
          </form>
          <a className="fm-go" href={url("wishlist")}>
            <ListChecks /> My list · {lines.length}
          </a>
        </div>
      </header>
      <nav className="fm-wrap">
        {nav.map(([k, title, Icon]) => (
          <a key={k} href={url(k)}>
            <Icon />
            {title}
          </a>
        ))}
        {pickup && (
          <a href={url("account")}>
            <PackageCheck />
            Pickups
          </a>
        )}
      </nav>
      <main className="fm-wrap">
        {message && (
          <button onClick={() => tell("")} role="status">
            {message}
          </button>
        )}
        {content()}
        {visit}
      </main>
      <footer>
        <div className="fm-wrap">
          <div className="fm-foot-grid">
            <div className="fm-identity">
              <a href={url()}>
                {shop.logo ? (
                  <img src={shop.logo} alt={shop.name} />
                ) : (
                  <>
                    <Leaf />
                    {shop.name}
                  </>
                )}
              </a>
              <p>
                {f.footer ||
                  shop.tagline ||
                  shop.description ||
                  "Browse our shelves, find weekly offers and plan your next visit."}
              </p>
              <div className="fm-social">
                {Object.entries(shop.ts.social || {}).map(
                  ([k, v]) =>
                    v && (
                      <a
                        key={k}
                        href={v}
                        aria-label={k}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <SocialIcon name={k} />
                      </a>
                    ),
                )}
              </div>
            </div>
            <div>
              <h3>Shop</h3>
              {Object.entries({
                products: "Groceries",
                deals: "Weekly offers",
                brands: "Brands",
                wishlist: "Shopping list",
                ...(pickup ? { account: "Pickup requests" } : {}),
              }).map(([k, v]) => (
                <a key={k} href={url(k)}>
                  {v}
                </a>
              ))}
            </div>
            <div>
              <h3>Help & info</h3>
              {Object.entries({
                about: "About us",
                contact: "Visit us",
                faq: "FAQs",
                returns: "Returns",
              })
                .filter(([k]) => shop.ts[k]?.enabled !== false)
                .map(([k, v]) => (
                  <a key={k} href={url(k)}>
                    {v}
                  </a>
                ))}
            </div>
            <div className="fm-contact">
              <h3>Get in touch</h3>
              {shop.phone && (
                <a href={"tel:" + shop.phone}>
                  <Phone />
                  {shop.phone}
                </a>
              )}
              {shop.email && (
                <a href={"mailto:" + shop.email}>
                  <Mail />
                  {shop.email}
                </a>
              )}
              {wa && (
                <a href={wa}>
                  <MessageCircle />
                  WhatsApp
                </a>
              )}
              <a href={directions}>
                <MapPin />
                {shop.address || "Get directions"}
              </a>
              {shop.ts.contact?.hours && (
                <span>
                  <Clock />
                  {shop.ts.contact.hours}
                </span>
              )}
            </div>
          </div>
          <div className="fm-legal">
            <span>
              © {new Date().getFullYear()} {shop.name}
            </span>
            <a href={url("privacy")}>Privacy policy</a>
            <a href={url("terms")}>Terms</a>
            <a href="https://ceylonra.eu.cc/">
              POS with a Built-in Website by <b>Ceylonra</b>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
