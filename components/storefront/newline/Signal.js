import { useState, useRef, useEffect, createContext, useContext } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Scale,
  X,
  Smartphone,
  Headphones,
  Watch,
  Boxes,
  MessageCircle,
  Radio,
  Menu,
  Search,
  Heart,
  ShoppingBag,
  UserRound,
  Signal as Bars,
  SlidersHorizontal,
} from "lucide-react";
import Atelier from "./Atelier";
import { art, defaults, pages } from "./signal.mjs";
import "./signal.css";
const Context = createContext(null);
export function Compare({ p }) {
  const ctx = useContext(Context);
  if (!ctx) return null;
  const { list, set } = ctx,
    active = list.includes(p);
  return (
    <button
      className="sg-compare"
      disabled={!active && list.length >= 3}
      aria-pressed={active}
      onClick={() => set(active ? list.filter((x) => x !== p) : [...list, p])}
    >
      <Scale />
      {active ? "Remove" : "Compare"}
    </button>
  );
}
function Comparison({ list, set, choice, shop, money, url, brands }) {
  const ref = useRef();
  if (!list.length) return null;
  const specs = list.map((p) =>
    Object.fromEntries(
      (p.description || "")
        .split("\n")
        .filter((x) => /^[^:]{1,28}:./.test(x))
        .map((x) => [
          x.split(":")[0].trim(),
          x.slice(x.indexOf(":") + 1).trim(),
        ]),
    ),
  );
  const rows = {
    Brand: (p) => brands.find((b) => b.id === p.brand)?.name,
    ...(shop.prices ? { Price: (p) => money(choice(p).price) } : {}),
    Options: (p) => p.variants.map((v) => v.name).join(", "),
    Warranty: (p) => p.warranty,
    Availability: (p) =>
      shop.sample ? "Sample" : choice(p).max ? "In stock" : "Sold out",
  };
  return (
    <>
      <div className="sg-tray">
        <button onClick={() => ref.current.showModal()}>
          <Scale />
          Compare ({list.length}/3)
        </button>
        <button aria-label="Clear comparison" onClick={() => set([])}>
          <X />
        </button>
      </div>
      <dialog ref={ref} className="sg-dialog">
        <button
          aria-label="Close comparison"
          onClick={() => ref.current.close()}
        >
          <X />
        </button>
        <h2>Side by side</h2>
        {list.length === 1 && <p>Select up to two more products to compare.</p>}
        <div>
          <table>
            <thead>
              <tr>
                <th>Device</th>
                {list.map((p) => (
                  <th key={p.id}>
                    <a href={url("products/" + encodeURIComponent(p.slug))}>
                      {p.images[0] && <img src={p.images[0]} alt="" />}
                      {p.name}
                    </a>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(rows).map(([name, get]) => (
                <tr key={name}>
                  <th>{name}</th>
                  {list.map((p) => (
                    <td key={p.id}>{get(p) || "—"}</td>
                  ))}
                </tr>
              ))}
              {[...new Set(specs.flatMap((s) => Object.keys(s)))].map((k) => (
                <tr key={k}>
                  <th>{k}</th>
                  {specs.map((s, i) => (
                    <td key={i}>{s[k] || "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </dialog>
    </>
  );
}
export default function Signal(props) {
  const [ids, save] = useState([]);
  const { shop, products } = props;
  const key =
    props.preview || !shop.id
      ? null
      : "signal:compare:" + shop.id + (shop.sample ? ":sample" : "");
  useEffect(() => {
    if (!key) return;
    try {
      const stored = JSON.parse(sessionStorage.getItem(key));
      if (Array.isArray(stored)) save(stored.slice(0, 3));
    } catch {}
  }, [key]);
  const list = ids
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);
  function set(items) {
    const next = items.map((p) => p.id);
    save(next);
    if (key)
      try {
        sessionStorage.setItem(key, JSON.stringify(next));
      } catch {}
  }
  const enabled = shop.ts.signal?.compare !== false;
  return (
    <Context.Provider value={enabled ? { list, set } : null}>
      <Atelier
        {...props}
        theme={{id:"signal",
          Home: SignalHome,
          Header: SignalHeader,
          Compare,
          pages,
          tray: enabled && <Comparison {...props} list={list} set={set} />,
        }}
      />
    </Context.Provider>
  );
}
function SignalHome({
  money,
  a,
  grid,
  sections,
  products,
  picks,
  categories,
  url,
  href,
  shop,
  digits,
  preview,
  allowed,
}) {
  const [second, slide] = useState(false),
    [paused, pause] = useState(false);
  useEffect(() => {
    if (
      paused ||
      preview ||
      a.slider === false ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const id = setInterval(() => slide((s) => !s), 7500);
    return () => clearInterval(id);
  }, [paused, preview, a.slider]);
  const alt = second && a.slider !== false;
  const get = (k) => a[k] || defaults[k],
    copy = (k) => get(k + (alt ? "2" : ""));
  const category = (pattern) => categories.find((c) => pattern.test(c.name));
  const target = (key, pattern) =>
    href(
      a[key] ||
        (category(pattern) ? "category:" + category(pattern).id : "products"),
    );
  function rail(title, list, path = "products") {
    return (
      list.length > 0 && (
        <section className="sg-rail">
          <div>
            <h2>{title}</h2>
            <a href={url(path)}>
              View all <ArrowRight />
            </a>
          </div>
          {grid(list.slice(0, 4))}
        </section>
      )
    );
  }
  const featured = (picks.length ? picks : products).slice(0, 4);
  const latest = products.filter(
    (p) => !featured.includes(p) || sections.show_featured === false,
  );
  const reviews = (a.reviews || "")
    .split("\n")
    .map((r) => r.split("|"))
    .filter((r) => r[1]?.trim());
  return (
    <div className="sg-home">
      <section
        className={"sg-hero" + (alt ? " sg-alt" : "")}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) pause(true);
        }}
      >
        <img
          key={String(alt)}
          src={copy("image") || art + (alt ? "phones" : "hero") + ".webp"}
          alt=""
        />
        <div>
          <small>
            <Radio />
            {copy("tag")}
          </small>
          <h1>{copy("title")}</h1>
          <p>{copy("intro")}</p>
          <a
            className="sg-btn"
            href={
              alt
                ? target("target2", /audio|ear|headphone/i)
                : target("target", /smartphone|mobile phone/i)
            }
          >
            {copy("cta")} <ArrowRight />
          </a>
        </div>
        {a.slider !== false && (
          <aside>
            <button
              aria-label="Previous slide"
              onClick={() => {
                pause(true);
                slide(!second);
              }}
            >
              <ChevronLeft />
            </button>
            0{alt ? 2 : 1} / 02
            <button
              aria-label="Next slide"
              onClick={() => {
                pause(true);
                slide(!second);
              }}
            >
              <ChevronRight />
            </button>
            <button
              aria-label={paused ? "Play" : "Pause"}
              onClick={() => pause(!paused)}
            >
              {paused ? <Play /> : <Pause />}
            </button>
          </aside>
        )}
      </section>
      {sections.show_categories !== false && !!categories.length && (
        <nav className="sg-cats">
          {categories.map((c) => {
            const Icon = /watch|wear/i.test(c.name)
              ? Watch
              : /audio|ear|head/i.test(c.name)
                ? Headphones
                : /phone|mobile/i.test(c.name)
                  ? Smartphone
                  : Boxes;
            return (
              <a key={c.id} href={href("category:" + c.id)}>
                {c.image_url ? <img src={c.image_url} alt="" /> : <Icon />}
                {c.name}
              </a>
            );
          })}
          {shop.prices && allowed("deals") && (
            <a href={url("deals")}>
              All offers <ArrowRight />
            </a>
          )}
        </nav>
      )}
      {sections.show_featured !== false && rail(get("featured"), featured)}
      {a.promos !== false && (
        <section className="sg-promos">
          {["", "2"].map((k, i) => (
            <a
              key={k}
              href={target("link" + k, i ? /watch|wear/i : /audio|ear|head/i)}
            >
              <img
                src={a["banner" + k] || art + (i ? "watch" : "buds") + ".webp"}
                alt=""
              />
              <small>{i ? "02" : "01"} / Spotlight</small>
              <h2>{get("promo" + k)}</h2>Explore <ArrowRight />
            </a>
          ))}
        </section>
      )}
      {sections.show_new_arrivals !== false &&
        rail(
          get("latest"),
          latest.length
            ? latest
            : sections.show_featured === false
              ? products
              : [],
        )}
      {shop.prices && a.budget !== false && (
        <Budget {...{ products, categories, url, money, a }} />
      )}
      {a.support !== false && (
        <section className="sg-help">
          <div>
            <h2>{get("help")}</h2>
            <p>{get("body")}</p>
          </div>
          <a
            className="sg-btn"
            href={digits ? "https://wa.me/" + digits : url("contact")}
          >
            <MessageCircle />
            {digits ? "WhatsApp" : "Contact us"}
          </a>
        </section>
      )}
      {!!reviews.length && (
        <section className="sg-reviews">
          <h2>Customer stories</h2>
          {reviews.map(([name, text], i) => (
            <blockquote key={i}>
              “{text}”<cite>{name}</cite>
            </blockquote>
          ))}
        </section>
      )}
    </div>
  );
}

export function SignalHeader({Icon=Bars,placeholder="Search phones, brands and accessories",match,
  shop,
  name,
  url,
  count,
  drawer,
  links,
  digits,
  products,
}) {
  const [query, set] = useState("");
  const matches = query.trim()
    ? products
        .filter((p) =>
          match?match(p,query):p.name.toLowerCase().includes(query.trim().toLowerCase()),
        )
        .slice(0, 5)
    : [];
  return (
    <header className="sg-header">
      <div className="sg-top">
        <button
          className="sg-menu"
          aria-label="Menu"
          onClick={() => drawer.current.showModal()}
        >
          <Menu />
        </button>
        <a className="sg-logo" href={url("")}>
          {!shop.logo && <Icon />}
          {name}
        </a>
        <form
          action={url("products")}
          role="search"
          onKeyDown={(e) => {
            if (e.key === "Escape") set("");
          }}
        >
          <Search />
          <input
            name="q"
            aria-label="Search shop"
            placeholder={placeholder}
            value={query}
            onChange={(e) => set(e.target.value)}
            autoComplete="off"
          />
          <button aria-label="Submit search">
            <ArrowRight />
          </button>
          {!!matches.length && (
            <div>
              {matches.map((p) => (
                <a
                  key={p.id}
                  href={url("products/" + encodeURIComponent(p.slug))}
                >
                  {p.images[0] && <img src={p.images[0]} alt="" />}
                  {p.name}
                  <ArrowRight />
                </a>
              ))}
            </div>
          )}
        </form>
        <div className="sg-actions">
          <a href={url("account")} aria-label="My account">
            <UserRound />
            <span>Account</span>
          </a>
          <a href={url("wishlist")} aria-label="Saved items">
            <Heart />
          </a>
          <a href={url("cart")} aria-label={"Bag " + count}>
            <ShoppingBag />
            <b>{count}</b>
          </a>
        </div>
      </div>
      <nav aria-label="Main navigation">
        {links}
        {digits && (
          <a className="sg-chat" href={"https://wa.me/" + digits}>
            <MessageCircle />
            Chat on WhatsApp
          </a>
        )}
      </nav>
    </header>
  );
}
function Budget({ products, categories, url, money, a }) {
  const [limit, set] = useState(null);
  const phones = new Set(
    categories
      .filter((c) =>
        /^(smarts*phones?|mobile( phones?)?|phones?|iphones?|android)(s|$|s*[-/])/i.test(
          c.name.trim(),
        ),
      )
      .map((c) => c.id),
  );
  const offers = products
    .filter((p) => !phones.size || phones.has(p.category))
    .map((p) => {
      const v = (p.variants.length ? p.variants : [p])
        .filter((v) => v.max > 0 && v.price > 0)
        .sort((x, y) => x.price - y.price)[0];
      return { p, v };
    })
    .filter((x) => x.v)
    .sort((x, y) => x.v.price - y.v.price);
  const prices = [...new Set(offers.map((x) => x.v.price))];
  if (prices.length < 2) return null;
  const index = Math.min(
    limit ?? Math.floor(prices.length / 2),
    prices.length - 1,
  );
  const options = offers.filter((x) => x.v.price <= prices[index]).reverse();
  return (
    <section className="sg-budget">
      <div>
        <small>
          <SlidersHorizontal /> Budget finder
        </small>
        <h2>
          {a.budgetHeading ||
            (phones.size ? "Find a phone in your budget" : "Shop by budget")}
        </h2>
        <label>
          Spend up to <strong>{money(prices[index])}</strong>
          <input
            type="range"
            min="0"
            max={prices.length - 1}
            value={index}
            aria-label="Maximum price"
            aria-valuetext={money(prices[index])}
            onChange={(e) => set(Number(e.target.value))}
          />
        </label>
        <div>
          <span>{money(prices[0])}</span>
          <span>{money(prices.at(-1))}</span>
        </div>
      </div>
      <div>
        <strong>
          {options.length} {options.length === 1 ? "match" : "matches"}
        </strong>
        <div>
          {options.map(({ p, v }) => (
            <a
              key={p.id}
              href={url(
                "products/" +
                  encodeURIComponent(p.slug) +
                  (p === v ? "" : "?option=" + encodeURIComponent(v.id)),
              )}
            >
              {p.images[0] && <img src={p.images[0]} alt="" />}
              <span>
                {p.name}
                {p !== v && <em>{v.name}</em>}
              </span>
              <strong>{money(v.price)}</strong>
              <ArrowRight />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
