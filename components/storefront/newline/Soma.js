import { useState, useEffect } from "react";
import {
  Flower2,
  Menu,
  ShoppingBag,
  Search,
  Heart,
  UserRound,
  ArrowRight,
  ArrowLeft,
  Pause,
  Play,
  MessageCircle,
  Leaf,
} from "lucide-react";
import Atelier from "./Atelier";
import { pages } from "./signal.mjs";
import { art, defaults, routines } from "./soma.mjs";
import "./soma.css";

function info(page, parts) {
  if (page === "terms")
    parts[3] = [
      "Shades and ingredients",
      "Confirm the shade and pack size before ordering. Colours may look different on your screen. Refer to the packaging for the current ingredient list.",
    ];
  if (page === "returns")
    parts.splice(
      1,
      2,
      [
        "Packaging and seals",
        "Keep the packaging and batch number. Contact us before opening an item you may want to exchange.",
      ],
      [
        "Before returning an item",
        "Ask us to confirm eligibility and return instructions before sending anything back.",
      ],
    );
  if (page === "faq")
    parts.unshift(
      [
        "Can I see a shade before ordering?",
        "Send us the product and shade name to request a photo in natural light.",
      ],
      [
        "Where can I find ingredients?",
        "Check the product details or request a photo of the current label from our team.",
      ],
    );
}
function Details({ a }) {
  return (
    <div className="so-note">
      <Leaf />
      {a.note || defaults.note}
    </div>
  );
}
function Header({ name, shop, links, count, url, drawer, products }) {
  const [q, set] = useState("");
  const matches = q.trim()
    ? products
        .filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()))
        .slice(0, 5)
    : [];
  return (
    <header className="so-top">
      <button aria-label="Menu" onClick={() => drawer.current.showModal()}>
        <Menu />
      </button>
      <form
        role="search"
        action={url("products")}
        onKeyDown={(e) => {
          if (e.key === "Escape") set("");
        }}
      >
        <button aria-label="Search shop">
          <Search />
        </button>
        <input
          autoComplete="off"
          aria-label="Search products"
          placeholder="Search the collection"
          name="q"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        {!!matches.length && (
          <div>
            {matches.map((p) => (
              <a
                key={p.id}
                href={url("products/" + encodeURIComponent(p.slug))}
              >
                {p.images[0] && <img src={p.images[0]} alt="" />}
                {p.name}
              </a>
            ))}
          </div>
        )}
      </form>
      <a className="so-logo" href={url("")}>
        {!shop.logo && <Flower2 />}
        {name}
      </a>
      <aside>
        <a href={url("account")} aria-label="My account">
          <UserRound />
        </a>
        <a href={url("wishlist")} aria-label="Saved items">
          <Heart />
        </a>
        <a href={url("cart")} aria-label={"Bag " + count}>
          <ShoppingBag />
          {count}
        </a>
      </aside>
      <nav>{links}</nav>
    </header>
  );
}
function Hero({ a, target, preview }) {
  const [index, set] = useState(0),
    [paused, pause] = useState(false);
  const second = index === 1 && a.slider !== false;
  useEffect(() => {
    if (
      preview ||
      paused ||
      a.slider === false ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = setInterval(() => set((i) => 1 - i), 8000);
    return () => clearInterval(timer);
  }, [preview, paused, a.slider]);
  const k = second ? "2" : "",
    copy = (name) => a[name + k] || defaults[name + k];
  function change() {
    pause(true);
    set(1 - index);
  }
  return (
    <section
      className={"so-hero" + (second ? " so-pink" : "")}
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) pause(true);
      }}
    >
      <img
        key={k}
        src={copy("image") || art + (second ? "rose" : "hero") + ".webp"}
        alt=""
      />
      <div key={"copy" + k}>
        <small>{copy("tag")}</small>
        <h1>{copy("title")}</h1>
        <p>{copy("intro")}</p>
        <a
          className="so-btn"
          href={target("target" + k, second ? /makeup|cosmetic/i : null)}
        >
          {copy("cta")}
          <ArrowRight />
        </a>
      </div>
      {a.slider !== false && (
        <aside>
          <button aria-label="Previous slide" onClick={change}>
            <ArrowLeft />
          </button>
          0{second ? 2 : 1} / 02
          <button aria-label="Next slide" onClick={change}>
            <ArrowRight />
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
  );
}
function Home({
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
}) {
  const [selected, choose] = useState("");
  const copy = (k) => a[k] || defaults[k];
  const target = (k, re) => {
    const c = re && categories.find((c) => re.test(c.name));
    return href(a[k] || (c ? "category:" + c.id : "products"));
  };
  const groups = categories.map((c) => ({
    ...c,
    items: products.filter((p) => p.category === c.id),
  }));
  const stocked = routines(groups, a.rituals);
  const group = stocked.find((c) => c.id === selected) || stocked[0];
  const cover = (c) =>
    c.image_url || c.items.find((p) => p.images.length)?.images[0];
  const featured =
    sections.show_featured === false
      ? []
      : (picks.length ? picks : products).slice(0, 4);
  const latest = products.filter((p) => !featured.includes(p)).slice(0, 4);
  const reviews = (a.reviews || "")
    .split("\n")
    .map((x) => x.split("|"))
    .filter((x) => x[1]?.trim());
  function shelf(title, list) {
    return (
      list.length > 0 && (
        <section className="so-shelf">
          <div>
            <h2>{title}</h2>
            <a href={url("products")}>
              Shop all <ArrowRight />
            </a>
          </div>
          {grid(list)}
        </section>
      )
    );
  }
  return (
    <>
      <Hero {...{ a, target, preview }} />
      <div className="so-wrap">
        {sections.show_categories !== false && !!groups.length && (
          <section className="so-groups">
            <h2>{copy("collections")}</h2>
            <nav>
              {groups.map((c) => (
                <a href={href("category:" + c.id)} key={c.id}>
                  {cover(c) ? <img src={cover(c)} alt="" /> : <Flower2 />}
                  {c.name}
                </a>
              ))}
            </nav>
          </section>
        )}
        {shelf(copy("featured"), featured)}
        {a.promos !== false && (
          <section className="so-duo">
            {["", "2"].map((k, i) => (
              <a
                key={k}
                href={target(
                  "link" + k,
                  i ? /wellness|home|aroma/i : /ayur|herbal/i,
                )}
              >
                <img
                  src={
                    a["banner" + k] || art + (i ? "candle" : "neem") + ".webp"
                  }
                  alt=""
                />
                <div>
                  <small>Collection 0{i + 1}</small>
                  <h2>{copy("promo" + k)}</h2>
                  <span>
                    Explore <ArrowRight />
                  </span>
                </div>
              </a>
            ))}
          </section>
        )}
        {sections.show_new_arrivals !== false && shelf(copy("latest"), latest)}
        {a.ritual !== false && stocked.length > 1 && (
          <section className="so-ritual">
            <div>
              <Flower2 />
              <h2>{copy("routine")}</h2>
              <p>
                Choose a moment to explore a selection of everyday favourites.
              </p>
              <nav>
                {stocked.map((c) => (
                  <button
                    key={c.id}
                    aria-pressed={group.id === c.id}
                    onClick={() => choose(c.id)}
                  >
                    {c.name}
                  </button>
                ))}
              </nav>
            </div>
            <aside>
              <a
                href={
                  group.category
                    ? href("category:" + group.category)
                    : url("products")
                }
              >
                {group.category ? "Explore " + group.name : "Shop all"}{" "}
                <ArrowRight />
              </a>
              {group.items.slice(0, 4).map((p) => (
                <a
                  key={p.id}
                  href={url("products/" + encodeURIComponent(p.slug))}
                >
                  {p.images[0] && <img src={p.images[0]} alt="" />}
                  {p.name}
                  <ArrowRight />
                </a>
              ))}
            </aside>
          </section>
        )}
        {!!reviews.length && (
          <section className="so-voices">
            <h2>Customer stories</h2>
            {reviews.map(([name, text], i) => (
              <blockquote key={i}>
                “{text}”<cite>{name}</cite>
              </blockquote>
            ))}
          </section>
        )}
        {a.support !== false && (
          <section className="so-help">
            <h2>{copy("help")}</h2>
            <p>{copy("body")}</p>
            <a
              className="so-btn"
              href={digits ? "https://wa.me/" + digits : url("contact")}
            >
              <MessageCircle />
              {digits ? "WhatsApp" : "Contact us"}
            </a>
          </section>
        )}
      </div>
    </>
  );
}
const theme = {
  id: "soma",
  ink: "#233e30",
  pages,
  Home,
  Header,
  Details,
  info,
  about: defaults.footer,
  announcement: "Discover the latest in beauty, Ayurveda and wellness",
};
export default function Soma(props) {
  return <Atelier {...props} theme={theme} />;
}
