"use client";
import { PLATFORM_URL } from "@/lib/utils/domains.mjs";
import { useRouter } from "next/navigation";
import { revision } from "./actions";
import { Fragment, useEffect, useState, useRef } from "react";
import {
  UserRound,
  Search,
  ShoppingCart,
  Heart,
  ChevronRight,
  LayoutGrid,
  Menu,
  X,
  Phone,
  Tag,
  ArrowRight,
  Monitor,
  Laptop,
  Cpu,
  Headphones,
  Mouse,
  Keyboard,
  PcCase,
  Package,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { Rotate, Reveal } from "./motion";
import {
  Details,
  Hero,
  Guidance,
  Top,
  Story,
  Feedback,
  Brands,
  Info,
} from "./content";
import Forms from "./Forms";
import Account, { BuyerHelp } from "./Account";
import "./theme.css";
import "./store.css";
import CarePoint from "./CarePoint";
import FreshMart from "./FreshMart";
import Haven from "./Haven";
import Torque from "./Torque";
import Soma from "./Soma";
import Signal from "./Signal";
import Atelier from "./Atelier";
import {
  blockOrder,
  defaultMenu,
  resolveTarget,
  collections,
} from "./catalog.mjs";

const titles = {
  products: "Shop all",
  deals: "Deals",
  wishlist: "Wishlist",
  brands: "Brands",
  cart: "Shopping cart",
  checkout: "Checkout",
  account: "My account",
  about: "About us",
  contact: "Contact",
  business: "Business sales",
  repairs: "Repairs",
  delivery: "Delivery",
  faq: "FAQs",
  returns: "Returns & warranty",
  terms: "Terms of service",
  privacy: "Privacy policy",
};
function choice(p) {
  return p.variants.find((v) => v.max) || p.variants[0] || p;
}
function icon(name) {
  return (
    [
      [/laptop/i, Laptop],
      [/desktop|case/i, PcCase],
      [/monitor/i, Monitor],
      [/audio|head/i, Headphones],
      [/mouse|mice/i, Mouse],
      [/keyboard/i, Keyboard],
      [/cpu|board|card/i, Cpu],
    ].find(([r]) => r.test(name))?.[1] || Package
  );
}
export default function Store({
  preview=false,
  shop,
  page,
  currentId,
  products,
  categories,
  brands,
}) {
  const [cart, update] = useState({}),
    [saved, save] = useState([]),
    [ready, setReady] = useState(false),
    [query, setQuery] = useState(""),
    [brand, setBrand] = useState(""),
    [sort, setSort] = useState("Featured"),
    [variant, pick] = useState(""),
    [image, view] = useState(0),
    [quantity, setQty] = useState(1),
    [notice, notify] = useState(null),
    [limit, more] = useState(24);
  const menu = useRef(),
    search = useRef();
  const router = useRouter();
  useEffect(() => {
    if(preview)return;
    let busy = false,
      stopped = false;
    async function check() {
      if (stopped || busy || document.hidden || !navigator.onLine) return;
      busy = true;
      try {
        const token = await revision(shop.id);
        if (!stopped && token !== shop.version) router.refresh();
      } catch {
        /* A later check retries transient network failures. */
      } finally {
        busy = false;
      }
    }
    const timer = setInterval(check, 12000);
    window.addEventListener("focus", check);
    window.addEventListener("online", check);
    return () => {
      stopped = true;
      clearInterval(timer);
      window.removeEventListener("focus", check);
      window.removeEventListener("online", check);
    };
  }, [router, shop.id, shop.version,preview]);
  const storage = "swiftpos:newline:" + shop.id;
  const url = (path = "") =>
    shop.customDomain
      ? "/" + path
      : "/store/" + encodeURIComponent(shop.slug) + (path ? "/" + path : "");
  const money = (n) =>
    (shop.currency === "LKR" ? "Rs. " : shop.currency + " ") +
    Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
  const ts = shop.ts,
    nl = ts.newline || {},
    sections = ts.sections || {};
  const enabled = (k) => ts[k]?.enabled !== false && nl[k] !== false;
  const selected = products.find((p) => p.id === currentId),
    category = categories.find((c) => c.id === currentId);
  const option =
    selected &&
    (selected.variants.find((v) => v.id === variant) || choice(selected));
  const catalog = new Map();
  for (const p of products)
    for (const v of p.variants.length ? p.variants : [p])
      catalog.set(v.id, { product: p, option: v });
  const entries = Object.entries(cart)
    .filter(([key]) => catalog.has(key))
    .map(([key, qty]) => ({ ...catalog.get(key), qty }));
  useEffect(() => {
    if (!ready) return;
    const active = new Set(products.map((p) => p.id));
    if (
      Object.keys(cart).length !== entries.length ||
      saved.some((key) => !active.has(key))
    ) {
      persist(
        Object.fromEntries(entries.map(({ option, qty }) => [option.id, qty])),
        saved.filter((key) => active.has(key)),
      );
      notify({ message: "Unavailable items removed" });
    }
  }, [ready, products, cart, saved]);
  const total = entries.reduce((sum, r) => sum + r.qty * r.option.price, 0);
  const offers = (!shop.prices || nl.promos === false ? [] : products)
    .filter((p) => choice(p).max && choice(p).old > choice(p).price)
    .map((p) => ({ ...p, old: choice(p).old, price: choice(p).price }));
  const promos = [];
  for (let i = 1, deal = 0; i <= 2; i++) {
    const key = "banner" + i;
    const heading = nl[key + "Headline"]?.trim();
    if (heading) {
      const target = nl[key + "Target"] || "products";
      const path = resolveTarget(target, categories);
      if (
        path !== null &&
        enabled(target) &&
        (target !== "deals" || shop.prices)
      ) {
        promos.push({
          name: heading,
          path,
          label: nl[key + "Label"],
          cta: nl[key + "Button"] || "Explore",
          images: [
            nl[key + "ImageURL"] ||
              "/themes/newline/" + (i === 1 ? "laptop" : "hero") + ".webp",
          ],
        });
        continue;
      }
    }
    const p = offers[deal++];
    if (p)
      promos.push({
        ...p,
        path: "products/" + p.slug,
        name: nl["promoTitle" + i] || p.name,
        cta: nl.promoButton || "Shop deal",
        label: (nl.promoLabel || "Save") + " " + money(p.old - p.price),
      });
  }
  const props = { shop, url };
  useEffect(() => {
    try {
      if(preview||shop.sample){setReady(true);return}
      const stored = JSON.parse(localStorage.getItem(storage) || "{}");
      update(
        Object.fromEntries(
          Object.entries(stored.cart || {}).filter(
            ([, n]) => Number.isInteger(n) && n > 0 && n <= 999,
          ),
        ),
      );
      save(Array.isArray(stored.saved) ? stored.saved : []);
    } catch {}
    const params = new URLSearchParams(location.search);
    setQuery(params.get("q") || params.get("search") || "");
    setBrand(params.get("brand") || "");
    if (params.has("option")) pick(params.get("option"));
    setReady(true);
    const focus = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        search.current?.closest("dialog")?.showModal();
        search.current?.focus();
      }
    };
    const refresh = (e) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("keydown", focus);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("keydown", focus);
      window.removeEventListener("pageshow", refresh);
    };
  }, [storage,shop.sample,preview]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(null), 3800);
    return () => clearTimeout(timer);
  }, [notice]);
  function persist(c, s) {
    if(preview||shop.sample)return;
    update(c);
    save(s);
    try {
      localStorage.setItem(storage, JSON.stringify({ cart: c, saved: s }));
    } catch {}
  }
  function change(key, n) {
    const next = { ...cart };
    if (n > 0) next[key] = Math.min(n, catalog.get(key).option.max);
    else delete next[key];
    persist(next, saved);
  }
  function add(v, n) {
    if ((cart[v.id] || 0) + n > v.max)
      return notify({ message: "Stock limit reached" });
    change(v.id, (cart[v.id] || 0) + n);
    notify({ message: "Added to cart" });
  }
  function step(n, max, set) {
    return (
      <div className="step">
        <button
          aria-label="Decrease quantity"
          disabled={n <= 1}
          onClick={() => set(n - 1)}
        >
          <Minus />
        </button>
        {n}
        <button
          aria-label="Increase quantity"
          disabled={n >= max}
          onClick={() => set(n + 1)}
        >
          <Plus />
        </button>
      </div>
    );
  }
  function heart(p) {
    return (
      <button
        aria-label={"Save " + p.name}
        className="heart"
        aria-pressed={saved.includes(p.id)}
        onClick={() =>
          persist(
            cart,
            saved.includes(p.id)
              ? saved.filter((k) => k !== p.id)
              : [...saved, p.id],
          )
        }
      >
        <Heart fill={saved.includes(p.id) ? "currentColor" : "none"} />
      </button>
    );
  }
  function picture(p, i = 0) {
    return p.images[i] ? (
      <img className="picture" src={p.images[i]} alt={p.name} />
    ) : (
      <span className="picture placeholder">
        <Package />
      </span>
    );
  }
  function navigation() {
    const items = Array.isArray(nl.menu) ? nl.menu : defaultMenu;
    return items.map(({ target, label }, i) => {
      const path = resolveTarget(target, categories);
      if (
        target === "brands" ||
        path === null ||
        !enabled(target) ||
        (target === "deals" && !shop.prices)
      )
        return null;
      return (
        <a
          key={i}
          className={
            target === "deals" ? "offer" : page === target ? "active" : ""
          }
          href={url(path)}
        >
          {target === "deals" && <Tag />}
          {label || titles[target] || "Home"}
        </a>
      );
    });
  }
  function links(keys) {
    return keys.filter(enabled).map((k) => (
      <a className={page === k ? "active" : ""} key={k} href={url(k)}>
        {titles[k]}
      </a>
    ));
  }
  function logo() {
    return (
      <a className="logo" href={url()}>
        {shop.logo ? (
          <img src={shop.logo} alt={shop.name} />
        ) : (
          <>
            <svg width="48" height="43" viewBox="0 0 48 42" fill="currentColor">
              <path d="M0 39 10 3h9L9 39zm13-19 6-17 12 20 6-20h10L37 39H27L16 20z" />
            </svg>
            <span>{shop.name}</span>
          </>
        )}
      </a>
    );
  }
  function directory() {
    return (
      <aside className="directory">
        <a className="cap" href={url("products")}>
          <LayoutGrid />
          {nl.categoryHeading || "All categories"}
          <ChevronRight />
        </a>
        {categories.map((c) => {
          const Icon = icon(c.name);
          return (
            <a
              key={c.id}
              className={c.id === currentId ? "active" : ""}
              href={url("category/" + c.slug)}
            >
              <Icon />
              {c.name}
              <ChevronRight />
            </a>
          );
        })}
      </aside>
    );
  }
  function price(v) {
    return shop.prices ? (
      <div>
        <em>{money(v.price)}</em>
        {v.old > v.price && <del>{money(v.old)}</del>}
      </div>
    ) : (
      <small>Enquire for pricing</small>
    );
  }
  function cards(list) {
    return (
      <div className="grid">
        {list.map((p) => {
          const v = choice(p),
            path = url("products/" + p.slug);
          return (
            <article key={p.id}>
              {v.max === 0 ? (
                <span className="discount">Out of stock</span>
              ) : (
                v.old > v.price && (
                  <span className="discount">
                    −{Math.round(100 * (1 - v.price / v.old))}%
                  </span>
                )
              )}
              {heart(p)}
              <a href={path}>
                {picture(p)}
                <small>
                  {categories.find((c) => c.id === p.category)?.name ||
                    shop.name}
                </small>
                <strong>{p.name}</strong>
              </a>
              <div className="row">
                {price(v)}
                {shop.orders &&
                  v.max > 0 &&
                  (p.variants.length ? (
                    <a className="link" href={path}>
                      Options
                    </a>
                  ) : (
                    <button
                      className="plus"
                      aria-label={"Add " + p.name}
                      onClick={() => add(v, 1)}
                    >
                      <ShoppingCart />
                    </button>
                  ))}
              </div>
            </article>
          );
        })}
      </div>
    );
  }
  function group(title, list) {
    return (
      list.length > 0 && (
        <section className="group">
          <div className="row">
            <h2>{title}</h2>
            <a href={url("products")} className="link">
              View all <ArrowRight />
            </a>
          </div>
          {cards(list)}
        </section>
      )
    );
  }
  const { picks, latest } = collections(products, (p) => choice(p).max, 4);
  const results = products
    .filter(
      (p) =>
        (!category || category.id === p.category) &&
        (!brand || brand === p.brand) &&
        (page !== "wishlist" || saved.includes(p.id)) &&
        (page !== "deals" ||
          (["haven","atelier","signal","soma","torque"].includes(ts.template)
            ? (p.variants.length ? p.variants : [p]).some(
                (v) => v.old > v.price,
              )
            : choice(p).old > choice(p).price)) &&
        query
          .trim()
          .toLowerCase()
          .split(/\s+/)
          .every((q) =>
            [
              p.name,
              p.description,
              p.sku,
              ts.template==="torque"?p.sku?.replace(/[-\s]/g,""):"",
              ...p.variants.map((v) => v.name),
              brands.find((b) => b.id === p.brand)?.name,
              categories.find((c) => c.id === p.category)?.name,
            ]
              .join(" ")
              .toLowerCase()
              .includes(q),
          ),
    )
    .sort((a, b) =>
      sort === "Featured"
        ? Number(b.featured) - Number(a.featured)
        : (choice(a).price - choice(b).price) *
          (sort === "Low to high" ? 1 : -1),
    );
  const title = selected?.name || category?.name || titles[page];
  const sidebar = sections.show_categories !== false && categories.length > 0;
  const digits = shop.whatsapp
    ?.replace(/\D/g, "")
    .replace(/^0(?=\d{9}$)/, "94");
  if(ts.template==="carepoint")return <CarePoint SocialIcon={SocialIcon} {...{shop,url,page,products,categories,brands,currentId,money,preview}}/>;
  if(ts.template==="freshmart")return <FreshMart SocialIcon={SocialIcon} {...{shop,url,page,products,categories,brands,currentId,money,preview}}/>;
  const Commerce=ts.template==="haven"?Haven:ts.template==="torque"?Torque:ts.template==="soma"?Soma:ts.template==="signal"?Signal:Atelier;
  if(["haven","torque","soma","signal","atelier"].includes(ts.template))
    return (
      <Commerce SocialIcon={SocialIcon}
        brands={brands} brand={brand} setBrand={setBrand} preview={preview} {...{
          shop,
          url,
          products,
          categories,
          selected,
          category,
          choice,
          entries,
          change,
          add,
          option,
          pick,
          quantity,
          setQty,
          image,
          view,
          results,
          query,
          setQuery,
          sort,
          setSort,
          ready,
          total,
          heart,
          step,
          money,
          page,
          notice,
          notify,
          search,
          limit,
          more,
          digits,
        }}
        clear={() => persist({}, saved)}
      />
    );
  const blue = shop.color || "#63ceff";
  const homeBlocks =
    page === "home"
      ? {
          guidance: nl.guidance !== false && <Guidance {...props} />,
          picks:
            sections.show_featured !== false &&
            group(nl.picksTitle || "Our picks", picks),
          repairs: <Story {...props} />,
          promos: promos.length > 0 && nl.promos !== false && (
            <section className="promos">
              {promos.map((p, i) => (
                <a className="promo" href={url(p.path)} key={i}>
                  <small>{p.label}</small>
                  <h2>{p.name}</h2>
                  <strong>
                    {p.cta} <ArrowRight />
                  </strong>
                  {picture(p)}
                </a>
              ))}
            </section>
          ),
          latest:
            sections.show_new_arrivals !== false &&
            group(nl.latestTitle || "New arrivals", latest),
          business: <Story {...props} business />,
          feedback: nl.feedback !== false && <Feedback {...props} />,
          brandStrip: nl.brandStrip !== false && brands.length > 0 && (
            <Brands heading={nl.brandsTitle} brands={brands} url={url} />
          ),
        }
      : {};
  return (
    <div
      className="nl"
      style={{
        "--blue": blue,
        "--nl-accent": shop.accent || blue,
      }}
    >
      <header>
        <Top {...props} offers={offers} money={money} />
        <div className="wrap mast">
          <button
            className="mobile"
            aria-label="Open menu"
            onClick={() => menu.current.showModal()}
          >
            <Menu />
          </button>
          {logo()}
          <form action={url("products")} className="search">
            <Search />
            <input
              ref={search}
              type="search"
              name="q"
              placeholder="Search products and brands…"
              aria-label="Search products"
            />
            <button aria-label="Search">
              <ArrowRight />
            </button>
          </form>
          {
            <a
              className="account-link"
              href={url("account")}
              aria-label="My account"
            >
              <UserRound />
            </a>
          }
          <a className="wishes" href={url("wishlist")} aria-label="Wishlist">
            <Heart fill={saved.length ? "currentColor" : "none"} />
            <span>Wishlist</span>
          </a>
          {shop.orders && (
            <a className="basket" href={url("cart")} aria-label="Cart">
              <span>
                <ShoppingCart />
                <b>{entries.reduce((n, r) => n + r.qty, 0)}</b>
              </span>
              <span>
                My cart<strong>{money(total)}</strong>
              </span>
            </a>
          )}
        </div>
        <div className="bar">
          <nav className="wrap">
            {navigation()}
            {shop.phone && (
              <a href={"tel:" + shop.phone}>
                <Phone />
                {shop.phone}
              </a>
            )}
          </nav>
        </div>
        <dialog ref={menu}>
          <div className="row">
            {logo()}
            <button aria-label="Close" onClick={() => menu.current.close()}>
              <X />
            </button>
          </div>
          {sidebar && directory()}
          {navigation()}
        </dialog>
      </header>
      <main className={"wrap store page-" + page}>
        {page !== "home" && (
          <div className="crumb">
            <a href={url()}>Home</a>
            <ChevronRight />
            {title}
          </div>
        )}
        {page === "home" ? (
          <>
            <div className={sidebar ? "split" : ""}>
              {sidebar && directory()}
              <Hero {...props} categories={categories} />
            </div>
            {blockOrder(nl).map((key) => (
              <Fragment key={key}>{homeBlocks[key]}</Fragment>
            ))}
          </>
        ) : page === "product" ? (
          <>
            <section className="product panel">
              <div>
                {picture(selected, image)}
                <div className="buy">
                  {selected.images.length > 1 &&
                    selected.images.map((src, i) => (
                      <button
                        key={i}
                        aria-label={"Photo " + (i + 1)}
                        onClick={() => view(i)}
                      >
                        <img src={src} width="54" alt="" />
                      </button>
                    ))}
                </div>
              </div>
              <div>
                <h1>{title}</h1>
                {price(option)}
                <p>{selected.description}</p>
                {selected.warranty && <p>{selected.warranty}</p>}
                {selected.variants.length > 0 && (
                  <label>
                    Choose an option
                    <select
                      value={option.id}
                      onChange={(e) => {
                        pick(e.target.value);
                        setQty(1);
                      }}
                    >
                      {selected.variants.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                          {!v.max ? " · Sold out" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <strong>{option.max ? "In stock" : "Out of stock"}</strong>
                <div className="buy">
                  {shop.orders && option.max > 0 && (
                    <>
                      {step(quantity, option.max, setQty)}
                      <button
                        className="primary"
                        onClick={() => add(option, quantity)}
                      >
                        Add to cart <ShoppingCart />
                      </button>
                      <button
                        className="primary"
                        disabled={!ready}
                        onClick={() => {
                          change(option.id, quantity);
                          router.push(url("checkout"));
                        }}
                      >
                        Buy now <ArrowRight />
                      </button>
                    </>
                  )}
                  {heart(selected)}
                </div>
                {!shop.orders && option.max > 0 && (
                  <div className="panel">
                    <p>
                      Online ordering is paused. Contact the shop to order this
                      item.
                    </p>
                    {digits ? (
                      <a
                        className="primary"
                        href={
                          "https://wa.me/" +
                          digits +
                          "?text=" +
                          encodeURIComponent(
                            "I’d like to order " +
                              selected.name +
                              (option !== selected ? " / " + option.name : ""),
                          )
                        }
                      >
                        Order on WhatsApp
                      </a>
                    ) : (
                      enabled("contact") && (
                        <a className="link" href={url("contact")}>
                          Contact shop
                        </a>
                      )
                    )}
                  </div>
                )}
                {
                  <p>
                    Bank transfer before packing · Courier fee payable on
                    arrival
                  </p>
                }
                <a href={url("delivery")}>
                  Delivery information <ArrowRight />
                </a>
                {shop.phone && (
                  <a href={"tel:" + shop.phone}>
                    <Phone /> Call {shop.phone}
                  </a>
                )}
              </div>
            </section>
            {group(
              "You may also like",
              products
                .filter(
                  (p) =>
                    p.id !== selected.id && p.category === selected.category,
                )
                .slice(0, 4),
            )}
          </>
        ) : page === "cart" ? (
          <>
            <h1>Your cart</h1>
            {entries.length && shop.orders ? (
              <div className="two">
                <section className="panel">
                  {entries.map(({ product: p, option: v, qty }) => (
                    <div key={v.id} className="line">
                      {picture(p)}
                      <div>
                        <a href={url("products/" + p.slug)}>
                          {p.name}
                          {p !== v ? " / " + v.name : ""}
                        </a>
                        {qty > v.max && (
                          <p role="alert">
                            Only {v.max} available. Update your cart.
                          </p>
                        )}
                        {step(qty, v.max, (n) => change(v.id, n))}
                      </div>
                      <div>
                        <strong>{money(v.price * qty)}</strong>
                        <button
                          aria-label="Remove"
                          onClick={() => change(v.id, 0)}
                        >
                          <Trash2 />
                        </button>
                      </div>
                    </div>
                  ))}
                </section>
                <aside className="panel summary">
                  <h2>Order summary</h2>
                  <div className="row">
                    Subtotal <em>{money(total)}</em>
                  </div>
                  <p>
                    {
                      "Bank transfer for products only. Pay the courier on arrival."
                    }
                  </p>
                  {entries.every((r) => r.qty <= r.option.max) && (
                    <a className="primary" href={url("checkout")}>
                      Checkout <ArrowRight />
                    </a>
                  )}
                  <a href={url("products")}>Continue shopping</a>
                  <BuyerHelp shop={shop} />
                </aside>
              </div>
            ) : (
              ready && <a href={url("products")}>Browse products</a>
            )}
          </>
        ) : page === "account" ? (
          <Account products={products} {...props} money={money} />
        ) : ["checkout", "business", "repairs"].includes(page) ? (
          ready && (
            <Forms
              {...props}
              page={page}
              cart={entries}
              total={total}
              money={money}
              clear={() => persist({}, saved)}
            />
          )
        ) : page === "brands" ? (
          <Brands heading={nl.brandsTitle} brands={brands} url={url} full />
        ) : ["category", "products", "deals", "wishlist"].includes(page) ? (
          <div className={sidebar ? "split catalog" : "catalog"}>
            {sidebar && directory()}
            <section>
              <div className="row">
                <h1>{title}</h1>
                {shop.prices && (
                  <select
                    aria-label="Sort"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    {["Featured", "Low to high", "High to low"].map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                )}
              </div>
              {(query || brand) && (
                <a className="query link" href={url("products")}>
                  {query || brands.find((b) => b.id === brand)?.name} <X />
                </a>
              )}
              {cards(results.slice(0, limit))}
              {results.length > limit && (
                <button className="primary" onClick={() => more(limit + 24)}>
                  Show more
                </button>
              )}
              {ready && !results.length && (
                <p>
                  No matching products.{" "}
                  <a className="link" href={url("products")}>
                    Browse all products
                  </a>
                </p>
              )}
            </section>
          </div>
        ) : (
          <Info {...props} page={page} categories={categories} SocialIcon={SocialIcon} />
        )}
      </main>
      <footer>
        <div className="wrap columns">
          <div>
            {logo()}
            <p>
              {nl.footerText ||
                shop.tagline ||
                shop.description ||
                "Computers, accessories and friendly local support."}
            </p>
            <div className="social-links">
              {Object.entries(shop.ts.social || {}).map(
                ([network, value]) =>
                  /^https?:\/\//.test(value) && (
                    <a
                      key={network}
                      aria-label={network}
                      href={value}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <SocialIcon name={network} />
                    </a>
                  ),
              )}
            </div>
          </div>
          <div>
            <strong>Shop</strong>
            {links(["products", "deals", "business"])}
          </div>
          <div>
            <strong>Customer care</strong>
            {links(["delivery", "returns", "faq", "contact"])}
          </div>
          <div>
            <strong>Contact us</strong>
            <Details shop={shop} />
          </div>
        </div>
        <div className="wrap legal">
          <span>
            © {new Date().getFullYear()} {shop.name}
          </span>
          {links(["terms", "privacy"])}
          <b className="creator-credit">
            POS with a Built-in Website by{" "}
            <a
              href={PLATFORM_URL + "/"}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ceylonra
            </a>
          </b>
        </div>
      </footer>
      {digits && page !== "checkout" && (
        <a
          className="whatsapp"
          aria-label="Chat on WhatsApp"
          target="_blank"
          rel="noreferrer"
          href={
            "https://wa.me/" +
            digits +
            "?text=" +
            encodeURIComponent(
              "Hi " +
                shop.name +
                ", I’d like more information about " +
                (title || "your products") +
                ".",
            )
          }
        >
          <img
            src="/themes/newline/whatsapp.svg"
            alt=""
            width="27"
            height="27"
          />
          <span>WhatsApp</span>
        </a>
      )}
      {notice && (
        <div className="toast" role="status">
          <CheckCircle2 />
          {notice.message}
          <a href={url("cart")}>
            View cart <ArrowRight />
          </a>
          <button aria-label="Dismiss" onClick={() => notify(null)}>
            <X />
          </button>
        </div>
      )}
      {!preview&&<Reveal />}
    </div>
  );
}

function SocialIcon({ name }) {
  const paths = {
    facebook:
      "M14 22V13H17L18 9H14V7Q14 5 16 5H18V2H15Q10 2 10 7V9H7V13H10V22Z",
    instagram:
      "M8 3H16Q21 3 21 8V16Q21 21 16 21H8Q3 21 3 16V8Q3 3 8 3ZM16 12A4 4 0 1 0 8 12A4 4 0 1 0 16 12M17 7H17.2",
    youtube:
      "M6 5H18Q22 5 22 10V14Q22 19 18 19H6Q2 19 2 14V10Q2 5 6 5ZM10 9L15 12L10 15Z",
    tiktok:
      "M14 3H17Q17 7 21 8V11Q18 11 17 10V16A6 6 0 1 1 10 10V13A3 3 0 1 0 14 16Z",
  };
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
