"use client";
import { useEffect, useRef, useState } from "react";
import {
  Search,
  Heart,
  ShoppingCart,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
  Laptop,
  PcCase,
  Monitor,
  Gpu,
  Keyboard,
  Headphones,
  Mouse,
  Cpu,
  LayoutGrid,
  Truck,
  Phone,
  MapPin,
  Clock,
  Tag,
  Banknote,
  Headset,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react";
import {
  categories,
  categorySlugs,
  products,
  productSlugs,
  item,
  money,
  contact,
  hours,
  closures,
} from "./catalog";
import { pages, titles } from "./pages";
import OrderForm from "./order";
import {
  TopBar,
  findBrand,
  Promotions,
  Brands,
  Office,
  Service,
  Reviews,
} from "./company";
import "./company.css";
import {
  Hero,
  Guidance,
  RepairStory,
  Testimonials,
  Info,
  WhatsApp,
  Reveal,
} from "./stories";
import "./flow.css";

const icons = [Laptop, PcCase, Monitor, Gpu, Cpu, Keyboard, Mouse, Headphones];
const categoryOrder = [0, 1, 2, 3, 7, 4, 6, 5];
const call = "tel:+94" + contact.phone.replaceAll(" ", "").slice(1);
const map =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(contact.address + ", Sri Lanka");
function Logo() {
  return (
    <a className="logo" href="/" aria-label="Newline Computers home">
      <svg width="48" height="43" viewBox="0 0 48 42" fill="currentColor">
        <path d="M0 39 10 3h9L9 39zm13-19 6-17 12 20 6-20h10L37 39H27L16 20z" />
      </svg>
      <span>
        NEWLINE<small>COMPUTERS</small>
      </span>
    </a>
  );
}
function Picture({ i }) {
  const cell = [1, 0, 3, 2, 4, 5, 6, 7, 8][i];
  return (
    <span
      className="picture"
      role="img"
      aria-label={products[i][1]}
      style={{
        backgroundPosition:
          (cell % 3) * 50 + "% " + Math.floor(cell / 3) * 50 + "%",
      }}
    />
  );
}
function Directory({ slug }) {
  return (
    <aside className="directory">
      <a href="/shop" className="cap">
        <LayoutGrid />
        All Categories
        <ChevronRight />
      </a>
      {categoryOrder.map((id, i) => {
        const Icon = icons[i];
        return (
          <a
            key={id}
            className={categorySlugs[id] === slug ? "active" : ""}
            href={"/" + categorySlugs[id]}
          >
            <Icon />
            {categories[id]}
            <ChevronRight />
          </a>
        );
      })}
    </aside>
  );
}
function Links({ ids }) {
  return ids.map((k) => (
    <a key={k} href={"/" + k}>
      {titles[k]}
    </a>
  ));
}
function Details() {
  return (
    <div className="contacts">
      <a href={call}>
        <Phone />
        {contact.phone}
      </a>
      <a href="mailto:info@newline.lk">info@newline.lk</a>
      <a href={map} target="_blank" rel="noopener noreferrer">
        <MapPin />
        {contact.address}
      </a>
      <span>
        <Clock />
        <span>
          {hours}
          <br />
          {closures}
        </span>
      </span>
    </div>
  );
}
function Header({ slug, count, total, faves }) {
  const menu = useRef(),
    input = useRef();
  useEffect(() => {
    function focus(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        input.current.focus();
      }
    }
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);
  return (
    <header>
      <TopBar />
      <div className="wrap mast">
        <button
          className="mobile"
          aria-label="Open menu"
          onClick={() => menu.current.showModal()}
        >
          <Menu />
        </button>
        <Logo />
        <form action="/shop" className="search">
          <Search />
          <input
            ref={input}
            type="search"
            name="q"
            placeholder="Search for products, brands and more..."
            aria-label="Search products"
          />
          <button aria-label="Submit search">
            <ArrowRight />
          </button>
        </form>
        <a className="wishes" href="/wishlist" aria-label="Wishlist">
          <Heart fill={faves ? "currentColor" : "none"} />
          <span>Wishlist</span>
        </a>
        <a
          href="/cart"
          className="basket"
          aria-label={"Cart, " + count + " items"}
        >
          <span>
            <ShoppingCart />
            <b>{count}</b>
          </span>
          <span>
            My Cart<strong>{money(total)}</strong>
          </span>
        </a>
      </div>
      <div className="bar">
        <nav className="wrap">
          <a className={slug === "home" ? "active" : ""} href="/">
            Home
          </a>
          <a className={slug === "shop" ? "active" : ""} href="/shop">
            Shop All
          </a>
          <a className="offer" href="/deals">
            <Tag />
            Deals
          </a>
          <a href="/repairs">Repairs</a>
          <a href="/brands">Brands</a>
          <a href="/delivery">Delivery</a>
          <a href="/about">About Us</a>
          <a href="/contact">Contact</a>
          <a href={call}>
            <Phone />
            {contact.phone}
          </a>
        </nav>
      </div>
      <dialog ref={menu}>
        <div className="row">
          <Logo />
          <button aria-label="Close menu" onClick={() => menu.current.close()}>
            <X />
          </button>
        </div>
        <Directory slug={slug} />
        <Links
          ids={[
            "shop",
            "deals",
            "brands",
            "business",
            "repairs",
            "delivery",
            "about",
            "contact",
            "faq",
          ]}
        />
      </dialog>
    </header>
  );
}
function Footer() {
  return (
    <footer>
      <div className="wrap columns">
        <div>
          <Logo />
          <p>
            Computers, components and accessories in Minuwangoda, Sri Lanka.
          </p>
          <a className="link" href="tel:+94771110207">
            <Phone /> Call for more info
          </a>
        </div>
        <div>
          <strong>Shop</strong>
          <Links
            ids={[
              "shop",
              "laptops",
              "desktop-pcs",
              "graphics-cards",
              "deals",
              "brands",
              "business",
            ]}
          />
        </div>
        <div>
          <strong>Customer care</strong>
          <Links
            ids={["delivery", "returns", "repairs", "faq", "about", "contact"]}
          />
        </div>
        <div>
          <strong>Contact us</strong>
          <Details />
        </div>
      </div>
      <div className="wrap legal">
        <span>© {new Date().getFullYear()} Newline Computers</span>
        <Links ids={["terms", "privacy"]} />
      </div>
    </footer>
  );
}

export default function Store({ slug }) {
  const [cart, update] = useState({}),
    [saved, save] = useState([]),
    [ready, init] = useState(false);
  const [query, search] = useState(""),
    [sort, order] = useState("Featured"),
    [added, notice] = useState(null),
    [qty, quantity] = useState(1);
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.newline || "{}");
      update(
        Object.fromEntries(
          Object.entries(data.cart || {}).filter(
            ([k, v]) => item(k) && Number.isInteger(v) && v > 0 && v <= 99,
          ),
        ),
      );
      if (Array.isArray(data.saved))
        save(data.saved.filter((i) => Number.isInteger(i) && products[i]));
    } catch {}
    if (slug === "shop")
      search(new URLSearchParams(location.search).get("q") || "");
    init(true);
  }, [slug]);
  useEffect(() => {
    if (added === null) return;
    const t = setTimeout(() => notice(null), 4500);
    return () => clearTimeout(t);
  }, [added]);
  function persist(c, s) {
    update(c);
    save(s);
    try {
      localStorage.newline = JSON.stringify({ cart: c, saved: s });
    } catch {}
  }
  function change(k, n) {
    const c = { ...cart };
    if (n) c[k] = Math.min(n, 99);
    else delete c[k];
    persist(c, saved);
  }
  function add(i, n = 1) {
    change(i, (cart[i] || 0) + n);
    notice({ i });
  }
  function heart(i) {
    return (
      <button
        className="heart"
        aria-label={"Save " + products[i][1]}
        aria-pressed={saved.includes(i)}
        onClick={() =>
          persist(
            cart,
            saved.includes(i) ? saved.filter((k) => k !== i) : [...saved, i],
          )
        }
      >
        <Heart fill={saved.includes(i) ? "currentColor" : "none"} />
      </button>
    );
  }
  function step(n, fn) {
    return (
      <div className="step">
        <button
          disabled={n === 1}
          aria-label="Decrease quantity"
          onClick={() => fn(n - 1)}
        >
          <Minus />
        </button>
        {n}
        <button
          disabled={n === 99}
          aria-label="Increase quantity"
          onClick={() => fn(n + 1)}
        >
          <Plus />
        </button>
      </div>
    );
  }
  const entries = Object.entries(cart),
    total = entries.reduce((s, [k, n]) => s + n * item(k)[3], 0);
  const id = productSlugs.indexOf(slug),
    category = categorySlugs.indexOf(slug);
  const brand = findBrand(query);
  const results = products
    .map((_, i) => i)
    .filter((i) => {
      const [c, name, spec, , old] = products[i];
      return (
        (category < 0 || category === c) &&
        (slug !== "deals" || old) &&
        (slug !== "wishlist" || saved.includes(i)) &&
        query
          .toLowerCase()
          .trim()
          .split(/\s+/)
          .every((q) =>
            (name + " " + spec + " " + categories[c]).toLowerCase().includes(q),
          )
      );
    })
    .sort((a, b) =>
      sort === "Featured"
        ? 0
        : (products[a][3] - products[b][3]) *
          (sort === "Price low to high" ? 1 : -1),
    );
  function cards(ids) {
    return (
      <div className="grid">
        {ids.map((i) => {
          const [c, name, , price, old] = products[i];
          return (
            <article key={i}>
              {old && (
                <span className="discount">
                  −{Math.round((1 - price / old) * 100)}%
                </span>
              )}
              {heart(i)}
              <a href={"/" + productSlugs[i]}>
                <Picture i={i} />
                <small>{categories[c]}</small>
                <strong>{name}</strong>
              </a>
              <div className="row">
                <div>
                  <em>{money(price)}</em>
                  {old && <del>{money(old)}</del>}
                </div>
                <button
                  className="plus"
                  aria-label={"Add " + name + " to cart"}
                  onClick={() => add(i)}
                >
                  <ShoppingCart />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    );
  }
  function group(title, ids, url) {
    return (
      <section className="group">
        <div className="row">
          <h2>{title}</h2>
          <a className="link" href={url}>
            View all <ArrowRight />
          </a>
        </div>
        {cards(ids)}
      </section>
    );
  }
  const home = slug === "home";
  return (
    <>
      <Header
        slug={slug}
        total={total}
        count={Object.values(cart).reduce((a, b) => a + b, 0)}
        faves={saved.length}
      />
      <main className={"wrap store page-" + slug}>
        {!home && (
          <div className="crumb">
            <a href="/">Home</a>
            <ChevronRight />
            {id >= 0 && (
              <>
                <a href="/shop">Shop</a>
                <ChevronRight />
              </>
            )}
            {titles[slug]}
          </div>
        )}
        {home ? (
          <>
            <div className="split">
              <Directory />
              <Hero />
            </div>
            <Guidance />
            {group("Featured products", [1, 2, 3, 0], "/shop")}
            <RepairStory />
            <Promotions />
            {group("Desk essentials", [4, 6, 5, 8], "/shop")}
            <Office />
            <Testimonials />
            <Reviews />
            <Brands />
          </>
        ) : slug === "brands" ? (
          <>
            <Brands full />
            <Guidance />
          </>
        ) : slug === "business" || slug === "repairs" ? (
          <Service business={slug === "business"} />
        ) : id >= 0 ? (
          <>
            <section className="product panel">
              <Picture i={id} />
              <div>
                <a className="link" href={"/" + categorySlugs[products[id][0]]}>
                  {categories[products[id][0]]}
                </a>
                <h1>{titles[slug]}</h1>
                <h2>
                  <em>{money(products[id][3])}</em>{" "}
                  {products[id][4] && <del>{money(products[id][4])}</del>}
                </h2>
                <ul>
                  {products[id][2].split(" • ").map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <div className="buy">
                  {step(qty, quantity)}
                  <button className="primary" onClick={() => add(id, qty)}>
                    Add to cart <ShoppingCart />
                  </button>
                  {heart(id)}
                </div>
                <a href="/delivery">
                  <Truck />
                  Cash on delivery ? View delivery details
                </a>
                <a href={call}>
                  <Phone />
                  Questions? {contact.phone}
                </a>
              </div>
            </section>
            {group(
              "You may also like",
              results.filter((i) => i !== id).slice(0, 4),
              "/shop",
            )}
          </>
        ) : slug === "cart" ? (
          <>
            <h1>Shopping cart</h1>
            {entries.length ? (
              <div className="two">
                <div className="panel">
                  {entries.map(([k, n]) => (
                    <div className="line" key={k}>
                      <Picture i={+k} />
                      <div>
                        <a href={"/" + productSlugs[k]}>{item(k)[1]}</a>
                        <p>{money(item(k)[3])} each</p>
                        {step(n, (v) => change(k, v))}
                      </div>
                      <div>
                        <strong>{money(n * item(k)[3])}</strong>
                        <button
                          aria-label="Remove item"
                          onClick={() => change(k, 0)}
                        >
                          <Trash2 />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <section className="panel summary">
                  <h2>Order summary</h2>
                  <div className="row">
                    Subtotal <em>{money(total)}</em>
                  </div>
                  <p>
                    You pay the delivery fee separately. We’ll confirm the fee
                    before dispatch.
                  </p>
                  <a className="primary" href="/checkout">
                    Checkout <ArrowRight />
                  </a>
                  <a href="/shop">Continue shopping</a>
                </section>
              </div>
            ) : (
              ready && <Empty />
            )}
          </>
        ) : slug === "checkout" || slug === "contact" ? (
          <div className="two">
            <OrderForm
              checkout={slug === "checkout"}
              entries={entries}
              cart={cart}
              ready={ready}
              total={total}
              clear={() => persist({}, saved)}
            />
            {slug === "contact" && (
              <section className="panel summary">
                <h2>Visit or call</h2>
                <Details />
                <a
                  className="link"
                  href={map}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in Maps <ArrowUpRight />
                </a>
              </section>
            )}
          </div>
        ) : pages[slug] ? (
          <Info slug={slug} />
        ) : (
          <div className="split catalog">
            <Directory slug={slug} />
            <section>
              <div className="row">
                <h1>{titles[slug]}</h1>
                <select
                  aria-label="Sort"
                  value={sort}
                  onChange={(e) => order(e.target.value)}
                >
                  {["Featured", "Price low to high", "Price high to low"].map(
                    (v) => (
                      <option key={v}>{v}</option>
                    ),
                  )}
                </select>
              </div>
              {slug === "laptops" && (
                <p className="shopIntro">
                  For lectures, long workdays or late-night gaming, start with
                  your budget. <a href={call}>Call us to compare laptops.</a>
                </p>
              )}
              {slug === "deals" && (
                <p className="shopIntro">
                  Compare the original price with your savings on each item.
                </p>
              )}
              {query && (
                <button
                  className="query"
                  onClick={() => {
                    search("");
                    history.replaceState(null, "", "/shop");
                  }}
                >
                  Results for “{query}” <X />
                </button>
              )}
              {brand && (
                <div className="panel summary group">
                  <h2>{brand}</h2>
                  <p>
                    Looking for a specific model? Check stock and current
                    pricing with our sales team.
                  </p>
                  <a
                    className="link"
                    href={"/contact?brand=" + encodeURIComponent(brand)}
                  >
                    Ask about {brand} <ArrowRight />
                  </a>
                </div>
              )}
              {results.length
                ? cards(results)
                : ready &&
                  !brand && (
                    <Empty
                      message={
                        slug === "wishlist"
                          ? "Your wishlist is empty"
                          : "No matching products"
                      }
                    />
                  )}
            </section>
          </div>
        )}
      </main>
      <Footer />
      <Reveal />
      {slug !== "checkout" && <WhatsApp topic={titles[slug]} />}
      {added && (
        <div className="toast" role="status">
          <CheckCircle2 />
          Added to cart
          <a href="/cart">
            View cart <ArrowRight />
          </a>
          <button aria-label="Dismiss" onClick={() => notice(null)}>
            <X />
          </button>
        </div>
      )}
    </>
  );
}
function Empty({ message = "Your cart is empty" }) {
  return (
    <section className="panel empty">
      <ShoppingBag />
      <h2>{message}</h2>
      <a className="primary" href="/shop">
        Browse products <ArrowRight />
      </a>
    </section>
  );
}
