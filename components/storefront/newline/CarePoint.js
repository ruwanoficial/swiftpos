import { useEffect, useRef, useState } from "react";
import {
  HeartPulse,
  Phone,
  Clock,
  MapPin,
  Search,
  ArrowRight,
  ListChecks,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  MessageCircle,
  Mail,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  Pause,
  Play,
  Home,
  LayoutGrid,
  Printer,
  HeartHandshake,
  PackageSearch,
  Store,
  Tag,
} from "lucide-react";
import { departmentIcon } from "@/components/DepartmentIcon";
import { art, defaults, pages, pairs } from "./carepoint.mjs";
import "./carepoint.css";

const options = (p) => (p.variants.length ? p.variants : [p]);
const inStock = (p) => options(p).some((v) => v.max > 0);
const words = (q) => q.toLowerCase().trim().split(/\s+/);
function Campaign({ shop, f, url, text }) {
  const [second, set] = useState(false),
    [paused, pause] = useState(false);
  const alternate = second && f.second !== false;
  useEffect(() => {
    if (
      paused ||
      f.second === false ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = setInterval(() => set((s) => !s), 8500);
    return () => clearInterval(timer);
  }, [paused, f.second]);
  return (
    <section
      className={"cp-hero" + (alternate ? " alternate" : "")}
      aria-label="Pharmacy highlights"
    >
      <img
        key={String(alternate)}
        alt=""
        fetchPriority="high"
        src={
          alternate
            ? f.secondImage || art + "oral.webp"
            : f.cover || art + "counter.webp"
        }
      />
      <div key={alternate ? "list" : "main"}>
        <small>
          <HeartPulse />{" "}
          {alternate ? "Plan your visit" : "Your neighbourhood pharmacy"}
        </small>
        <h1>{text(alternate ? "secondTitle" : "headline")}</h1>
        <p>{text(alternate ? "secondCopy" : "intro")}</p>
        <a
          className="cp-action"
          href={url(alternate ? "wishlist" : "products")}
        >
          {alternate ? "Open my list" : "Explore products"}
          <ArrowRight />
        </a>
        {shop.phone && (
          <a className="cp-call" href={"tel:" + shop.phone}>
            <Phone /> Call pharmacy
          </a>
        )}
      </div>
      {f.second !== false && (
        <aside>
          <button aria-label="Previous slide" onClick={() => set(!alternate)}>
            <ChevronLeft />
          </button>
          <span>{alternate ? "02" : "01"} / 02</span>
          <button aria-label="Next slide" onClick={() => set(!alternate)}>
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
  );
}
export default function CarePoint({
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
  const f = shop.ts.carepoint || {},
    sections = shop.ts.sections || {},
    text = (k) => f[k]?.trim() || defaults[k];
  const [list, save] = useState({}),
    [ready, loaded] = useState(false),
    [selected, select] = useState({}),
    [photo, view] = useState(0),
    [q, search] = useState(""),
    [brand, filter] = useState(""),
    [stock, available] = useState(false),
    [sort, order] = useState("latest"),
    [limit, more] = useState(24),
    [feedback, reply] = useState(0);
  const drawer = useRef(null),
    key = "carepoint:list:" + shop.id;
  useEffect(() => {
    if (preview) return;
    try {
      const values = JSON.parse(sessionStorage.getItem(key) || "{}");
      save(
        Object.fromEntries(
          Object.entries(values).filter(
            ([, n]) => Number.isInteger(n) && n > 0 && n <= 99,
          ),
        ),
      );
    } catch {}
    const params = new URLSearchParams(window.location.search);
    search(params.get("q") || "");
    filter(params.get("brand") || "");
    if (currentId && params.has("option"))
      select({ [currentId]: params.get("option") });
    loaded(true);
  }, [key, preview, currentId]);
  function change(id, n) {
    if (shop.sample || preview) return;
    const next = { ...list };
    if (n > 0) next[id] = Math.min(99, n);
    else delete next[id];
    save(next);
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }
  const lines = products.flatMap((p) =>
    options(p)
      .filter((v) => list[v.id])
      .map((v) => ({ p, v, n: list[v.id] })),
  );
  const department = (c) => url("category/" + encodeURIComponent(c.slug)),
    detail = (p, v) =>
      url(
        "products/" +
          encodeURIComponent(p.slug) +
          (v && p !== v ? "?option=" + encodeURIComponent(v.id) : ""),
      );
  const publicPage = (k) =>
    Object.hasOwn(pages, k) &&
    shop.ts[k]?.enabled !== false &&
    (k !== "deals" || (shop.prices && f.offers !== false));
  const nav = [
    ...new Set(
      (f.navigation || "products,deals,brands,about,faq,contact")
        .split(",")
        .map((s) => s.trim())
        .filter(publicPage),
    ),
  ];
  const target = (k) => {
    const c = categories.find((c) => c.id === k);
    return c ? department(c) : url(publicPage(k) ? k : "products");
  };
  const map = shop.ts.contact?.map_query || shop.address;
  const directions = /^https:\/\//i.test(shop.ts.contact?.maps_url)
    ? shop.ts.contact.maps_url
    : "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(map || shop.name);
  const visit = publicPage("contact") ? url("contact") : directions;
  const wa = shop.whatsapp?.replace(/\D/g, "").replace(/^0(?=\d{9}$)/, "94");
  const hours = shop.ts.contact?.hours;
  const logo = (
    <a className="cp-logo" href={url()}>
      {shop.logo ? (
        <img src={shop.logo} alt={shop.name} />
      ) : (
        <>
          <HeartPulse />
          {shop.name}
        </>
      )}
    </a>
  );
  const contacts = (
    <div className="cp-contact">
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
        <a href={"https://wa.me/" + wa}>
          <MessageCircle />
          WhatsApp
        </a>
      )}
      {hours && (
        <span>
          <Clock />
          {hours}
        </span>
      )}
      {map && (
        <a href={directions}>
          <MapPin />
          {shop.address || map}
        </a>
      )}
    </div>
  );
  const sale = (v) => publicPage("deals") && v.old > v.price && v.max > 0;
  const all = products.filter((p) => !f.hideSold || inStock(p));
  const discounted = all.filter((p) => options(p).some(sale));
  const brandList = brands.filter((b) => all.some((p) => p.brand === b.id));
  const category = categories.find((c) => c.id === currentId);
  function variant(p, offer = false) {
    const variants = options(p).filter((v) => !offer || sale(v));
    return (
      variants.find((v) => v.id === selected[p.id]) ||
      variants.find((v) => v.max) ||
      variants[0] ||
      options(p)[0]
    );
  }
  function action(v) {
    if (shop.sample) return <small>Sample · Preview only</small>;
    if (list[v.id])
      return (
        <div className="cp-qty">
          <button
            aria-label="Decrease quantity"
            onClick={() => change(v.id, list[v.id] - 1)}
          >
            <Minus />
          </button>
          <span>{list[v.id]} on list</span>
          <button
            disabled={list[v.id] >= 99}
            aria-label="Increase quantity"
            onClick={() => change(v.id, list[v.id] + 1)}
          >
            <Plus />
          </button>
        </div>
      );
    return (
      <button
        className="cp-add"
        disabled={!ready || !v.max}
        onClick={() => change(v.id, 1)}
      >
        <Plus /> Add to list
      </button>
    );
  }
  function product(p, full = false, offer = false) {
    const v = variant(p, offer);
    const img = p.images[full ? photo : 0] || p.images[0];
    return (
      <article className={full ? "cp-detail" : "cp-card"} key={p.id}>
        <div>
          <a href={full ? img : detail(p, v)} className="cp-img">
            {img ? (
              <img loading="lazy" src={img} alt={p.name} />
            ) : (
              <ShoppingBag />
            )}
            {sale(v) && <b>Save {money(v.old - v.price)}</b>}
          </a>
          {full && p.images.length > 1 && (
            <div className="cp-thumbs">
              {p.images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => view(i)}
                  aria-pressed={photo === i}
                >
                  <img src={src} alt={"Photo " + (i + 1)} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <small>
            {brands.find((b) => b.id === p.brand)?.name ||
              categories.find((c) => c.id === p.category)?.name}
          </small>
          {full ? (
            <h1>{p.name}</h1>
          ) : (
            <h3>
              <a href={detail(p, v)}>{p.name}</a>
            </h3>
          )}
          {p.variants.length > 0 && (
            <select
              aria-label={p.name + " options"}
              value={v.id}
              onChange={(e) => select({ ...selected, [p.id]: e.target.value })}
            >
              {p.variants
                .filter((o) => !offer || sale(o))
                .map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
            </select>
          )}
          {shop.prices && (
            <strong>
              {money(v.price)} {sale(v) && <s>{money(v.old)}</s>}
            </strong>
          )}
          {!shop.sample && f.stock !== false && (
            <span>
              {v.max ? "Available in store" : "Currently unavailable"}
            </span>
          )}
          {action(v)}
          {full && (
            <>
              <p>{p.description}</p>
              {!shop.sample && (
                <>
                  <p>
                    Confirm the pack and availability with our team before
                    visiting. Your list does not reserve stock.
                  </p>
                  <a
                    className="cp-link"
                    href={shop.phone ? "tel:" + shop.phone : visit}
                  >
                    Contact the pharmacy <ArrowRight />
                  </a>
                </>
              )}
            </>
          )}
        </div>
      </article>
    );
  }
  function group(title, items, dest = "products") {
    return (
      items.length > 0 && (
        <section className="cp-section">
          <div className="cp-row">
            <h2>{title}</h2>
            <a className="cp-link" href={url(dest)}>
              View all <ArrowRight />
            </a>
          </div>
          <div className="cp-grid">
            {items.slice(0, 4).map((p) => product(p, false, dest === "deals"))}
          </div>
        </section>
      )
    );
  }
  const depts = (
    <div className="cp-depts">
      {categories.map((c) => (
        <a
          key={c.id}
          href={department(c)}
          aria-current={category?.id === c.id ? "page" : undefined}
        >
          <img
            src={c.image_url || departmentIcon(c.name, art + "HeartPulse.svg")}
            alt=""
          />
          {c.name}
        </a>
      ))}
    </div>
  );
  const labels = (
    <div className="cp-brands">
      {brandList.map((b) => (
        <a key={b.id} href={url("products?brand=" + encodeURIComponent(b.id))}>
          {b.logo_url ? <img alt={b.name} src={b.logo_url} /> : b.name}
        </a>
      ))}
    </div>
  );
  const pharmacist = (
    <section className="cp-consult">
      <HeartHandshake />
      <div>
        <h2>{text("careTitle")}</h2>
        <p>{text("careCopy")}</p>
      </div>
      <a className="cp-action" href={shop.phone ? "tel:" + shop.phone : visit}>
        {shop.phone ? "Call pharmacy" : "Visit us"} <ArrowRight />
      </a>
    </section>
  );
  const services = (
    <section className="cp-services">
      {pairs(text("services")).map(([title, body], i) => {
        const Icon = [PackageSearch, HeartPulse, ListChecks][i % 3];
        return (
          <div key={i}>
            <Icon />
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        );
      })}
    </section>
  );
  const reviews = pairs(f.reviews),
    quote = reviews[feedback % reviews.length];
  const faq = (
    <section className="cp-faq">
      {pairs(text("faq")).map(([q, a], i) => (
        <details key={i}>
          <summary>
            {q}
            <Plus />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
  function home() {
    const offers = discounted.slice(0, 4);
    const picks =
      sections.show_featured === false
        ? []
        : all.filter((p) => p.featured && !offers.includes(p)).slice(0, 4);
    const arrivals = all.filter(
      (p) => !offers.includes(p) && !picks.includes(p),
    );
    const promos = [1, 2]
      .map((n) => "promo" + n)
      .filter(
        (k) =>
          f[k + "Visible"] !== false &&
          (!f[k + "Until"] ||
            Date.now() < Date.parse(f[k + "Until"] + "T23:59:59+05:30")),
      );
    return (
      <>
        <Campaign {...{ shop, f, url, text }} />
        {preview && !shop.sample && !all.length && (
          <p role="status">
            Select a public department with visible products to preview your
            shelves.
          </p>
        )}
        {f.showServices !== false && services}
        {sections.show_categories !== false && categories.length > 0 && (
          <section className="cp-section">
            <div className="cp-row">
              <h2>Browse by department</h2>
              <a className="cp-link" href={url("products")}>
                All products <ArrowRight />
              </a>
            </div>
            {depts}
          </section>
        )}
        {publicPage("deals") &&
          group(f.offerHeading || defaults.offers, offers, "deals")}
        {promos.length > 0 && (
          <section className="cp-promos">
            {promos.map((k) => (
              <a href={target(f[k + "Link"])} key={k}>
                <div>
                  <h2>{text(k + "Title")}</h2>
                  <p>{text(k + "Text")}</p>
                  <span className="cp-link">
                    {f[k + "Button"] || "Explore"} <ArrowRight />
                  </span>
                </div>
                <img
                  loading="lazy"
                  src={
                    f[k + "Image"] ||
                    art + (k === "promo1" ? "routine" : "travel") + ".webp"
                  }
                  alt=""
                />
              </a>
            ))}
          </section>
        )}
        {sections.show_featured !== false && group(text("featured"), picks)}
        {f.showCare !== false && pharmacist}
        {sections.show_new_arrivals !== false &&
          group(text("latest"), arrivals)}
        {f.showReviews !== false && quote && (
          <section className="cp-reviews">
            <small>Customer feedback</small>
            <blockquote>“{quote[1]}”</blockquote>
            <p>{quote[0]}</p>
            {reviews.length > 1 && (
              <button onClick={() => reply((n) => n + 1)}>
                Next review <ArrowRight />
              </button>
            )}
            {/^https:\/\//i.test(f.reviewLink) && (
              <a className="cp-link" href={f.reviewLink}>
                Leave a review <ArrowRight />
              </a>
            )}
          </section>
        )}
        {f.showBrands !== false && brandList.length > 0 && (
          <section className="cp-section">
            <h2>Brands on our shelves</h2>
            {labels}
          </section>
        )}
        <section className="cp-section cp-questions">
          <div>
            <small>Before your visit</small>
            <h2>Common questions</h2>
            <a className="cp-link" href={url("faq")}>
              View FAQs <ArrowRight />
            </a>
          </div>
          {faq}
        </section>
      </>
    );
  }
  function content() {
    if (page === "home") return home();
    if (page === "product") {
      const p = products.find((p) => p.id === currentId);
      return (
        p && (
          <>
            <a className="cp-link" href={url("products")}>
              ← All products
            </a>
            {product(p, true)}
            {group(
              "From this department",
              all.filter((x) => x.category === p.category && p.id !== x.id),
            )}
            {pharmacist}
          </>
        )
      );
    }
    if (["products", "category", "deals"].includes(page)) {
      const items = (page === "deals" ? discounted : all).filter(
        (p) =>
          (!category || p.category === category.id) &&
          (!brand || p.brand === brand) &&
          (!stock || inStock(p)) &&
          words(q).every((w) =>
            [
              p.name,
              p.sku,
              ...p.variants.map((v) => v.name),
              categories.find((c) => c.id === p.category)?.name,
              brands.find((b) => b.id === p.brand)?.name,
            ]
              .join(" ")
              .toLowerCase()
              .includes(w),
          ),
      );
      if (sort !== "latest")
        items.sort(
          (a, b) =>
            (variant(a, page === "deals").price -
              variant(b, page === "deals").price) *
            (sort === "low" ? 1 : -1),
        );
      return (
        <section className="cp-section">
          <h1>{category?.name || pages[page]}</h1>
          <p>{category?.description}</p>
          {page !== "deals" && depts}
          <div className="cp-tools">
            <input
              aria-label="Filter products"
              placeholder="Filter products"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Brand"
              value={brand}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All brands</option>
              {brandList.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            {shop.prices && (
              <select
                aria-label="Sort by"
                value={sort}
                onChange={(e) => order(e.target.value)}
              >
                <option value="latest">Newest</option>
                <option value="low">Lowest price</option>
                <option value="high">Highest price</option>
              </select>
            )}
            {f.stock !== false && !shop.sample && (
              <label>
                <input
                  type="checkbox"
                  checked={stock}
                  onChange={(e) => available(e.target.checked)}
                />{" "}
                In stock
              </label>
            )}
            <a href={url("products")}>Reset</a>
          </div>
          <div className="cp-grid">
            {items
              .slice(0, limit)
              .map((p) => product(p, false, page === "deals"))}
          </div>
          {!items.length && (
            <p>
              No products to display.{" "}
              <a className="cp-link" href={visit}>
                Contact us <ArrowRight />
              </a>
            </p>
          )}
          {limit < items.length && (
            <button className="cp-action" onClick={() => more(limit + 24)}>
              Show more
            </button>
          )}
        </section>
      );
    }
    if (page === "wishlist")
      return (
        <section className="cp-section cp-list">
          <h1>My list</h1>
          <p>
            Saved in this browser tab for your visit. No items are reserved.
          </p>
          {lines.map(({ p, v, n }) => (
            <article key={v.id}>
              <a href={detail(p, v)}>
                {p.name} {v !== p && "· " + v.name}
              </a>
              {action(v)}
              {shop.prices && money(n * v.price)}
              <button
                aria-label={"Remove " + p.name}
                onClick={() => change(v.id, 0)}
              >
                <Trash2 />
              </button>
            </article>
          ))}
          {!lines.length ? (
            <a className="cp-action" href={url("products")}>
              Browse catalogue
            </a>
          ) : (
            <>
              {shop.prices && (
                <h2>
                  Estimated total ·{" "}
                  {money(lines.reduce((t, x) => t + x.n * x.v.price, 0))}
                </h2>
              )}
              <div className="cp-tools">
                <button onClick={() => window.print()}>
                  <Printer /> Print list
                </button>
                <button
                  onClick={() => {
                    if (confirm("Clear your list?")) {
                      save({});
                      try {
                        sessionStorage.removeItem(key);
                      } catch {}
                    }
                  }}
                >
                  Clear list
                </button>
              </div>
            </>
          )}
        </section>
      );
    return (
      <section className="cp-section cp-info">
        <h1>
          {page === "about" ? shop.ts.about?.title || pages.about : pages[page]}
        </h1>
        {page === "brands" ? (
          labels
        ) : page === "faq" ? (
          faq
        ) : page === "contact" ? (
          <div className="cp-location">
            <div>
              <h2>{shop.name}</h2>
              {contacts}
              <a className="cp-action" href={directions}>
                Get directions <MapPin />
              </a>
            </div>
            {map && (
              <iframe
                loading="lazy"
                title="Pharmacy location"
                src={
                  "https://www.google.com/maps?q=" +
                  encodeURIComponent(map) +
                  "&output=embed"
                }
              />
            )}
          </div>
        ) : page === "about" ? (
          <>
            <div className="cp-location">
              <p>
                {f.about ||
                  shop.ts.about?.body ||
                  shop.description ||
                  defaults.about}
              </p>
              <img
                src={
                  f.aboutPhoto ||
                  shop.ts.about?.image_url ||
                  f.cover ||
                  art + "counter.webp"
                }
                alt=""
              />
            </div>
            {services}
          </>
        ) : (
          <p>{text(page)}</p>
        )}
        {page !== "contact" && pharmacist}
      </section>
    );
  }
  const links = nav.map((k) => (
    <a key={k} href={url(k)} aria-current={page === k ? "page" : undefined}>
      {pages[k]}
    </a>
  ));
  const accent = /^#[\da-f]{6}$/i.test(f.accent) ? f.accent : "#006e68";
  return (
    <div className="cp" style={{ "--cp": accent }}>
      <div className="cp-note">
        {shop.sample
          ? "Sample catalogue · Preview only · Items are not for sale"
          : f.notice ||
            shop.announcement ||
            "Explore online · Purchase in store"}
      </div>
      <header>
        <div className="cp-wrap cp-top">
          <button
            aria-label="Open navigation"
            onClick={() => drawer.current.showModal()}
          >
            <Menu />
          </button>
          {logo}
          <form action={url("products")}>
            <input
              name="q"
              aria-label="Search catalogue"
              placeholder="Search products, brands or departments"
            />
            <button aria-label="Search">
              <Search />
            </button>
          </form>
          <a href={visit}>
            <MapPin /> Visit us
          </a>
          <a className="cp-list-link" href={url("wishlist")}>
            <ListChecks />
            My list · {lines.length}
          </a>
        </div>
        <nav className="cp-wrap">
          {links}
          {shop.phone && (
            <a href={"tel:" + shop.phone}>
              <Phone />
              {shop.phone}
            </a>
          )}
        </nav>
      </header>
      <dialog ref={drawer}>
        <button aria-label="Close menu" onClick={() => drawer.current.close()}>
          <X />
        </button>
        {logo}
        {links}
      </dialog>
      <main className="cp-wrap">{content()}</main>
      <footer>
        <div className="cp-wrap">
          <div className="cp-foot">
            <div>
              {logo}
              <p>{text("footer")}</p>
              <div className="cp-social">
                {Object.entries(shop.ts.social || {}).map(
                  ([name, v]) =>
                    v &&
                    /^https?:\/\//.test(v) && (
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={name}
                        href={v}
                        key={name}
                      >
                        <SocialIcon name={name} />
                      </a>
                    ),
                )}
              </div>
            </div>
            <div>
              <h3>Browse</h3>
              {["products", "deals", "brands", "wishlist"]
                .filter(publicPage)
                .map((k) => (
                  <a key={k} href={url(k)}>
                    {pages[k]}
                  </a>
                ))}
            </div>
            <div>
              <h3>Help & info</h3>
              {["about", "contact", "faq", "returns"]
                .filter(publicPage)
                .map((k) => (
                  <a key={k} href={url(k)}>
                    {pages[k]}
                  </a>
                ))}
            </div>
            <div>
              <h3>Contact</h3>
              {contacts}
            </div>
          </div>
          <div className="cp-legal">
            <span>
              © {new Date().getFullYear()} {shop.name}
            </span>
            <a href={url("privacy")}>Privacy</a>
            <a href={url("terms")}>Terms</a>
            <a href="https://ceylonra.eu.cc/">
              POS with a Built-in Website by <b>Ceylonra</b>
            </a>
          </div>
        </div>
      </footer>
      <nav className="cp-dock">
        {[
          ["", Home, "Home"],
          ["products", LayoutGrid, "Browse"],
          ...(publicPage("deals") ? [["deals", Tag, "Offers"]] : []),
          ["wishlist", ListChecks, "My list"],
          ["contact", Store, "Visit"],
        ].map(([k, Icon, label]) => (
          <a key={k} href={k === "contact" ? visit : url(k)}>
            <Icon />
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}
