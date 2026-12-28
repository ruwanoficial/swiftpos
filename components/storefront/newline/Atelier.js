import { CampaignRail, Lookbook, Services } from "./AtelierFeatures";
import { useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
  MessageCircle,
  Shirt,
  ChevronDown,
  Trash2,
} from "lucide-react";
import { resolveTarget } from "./catalog.mjs";
import Account, { BuyerHelp } from "./Account";
import Forms from "./Forms";
import { infoPages } from "./pages";
import { Offers, Voices, StyleDesk } from "./AtelierFeatures";
import { GalleryTools, FitGuide, Recent } from "./AtelierShopping";
import "./atelier.css";

const fashionLabels = {
  products: "Shop all",
  deals: "Sale",
  wishlist: "Saved items",
  cart: "Shopping bag",
  returns: "Returns & exchanges",
  delivery: "Delivery",
  privacy: "Privacy",
  terms: "Terms",
  faq: "FAQs",
  about: "Our story",
  contact: "Contact",
  account: "My account",
};
function photo(src, alt) {
  return src ? (
    <img loading="lazy" src={src} alt={alt} />
  ) : (
    <ShoppingBag aria-hidden="true" size={48} />
  );
}
export default function Atelier({
  theme,SocialIcon,shop,
  url,
  products,
  brands = [],
  brand,
  setBrand,
  preview,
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
  clear,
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
}) {
  const labels=theme?.pages||fashionLabels, a = (theme?shop.ts[theme.id]:shop.ts.atelier) || {},
    sections = shop.ts.sections || {};
  const drawer = useRef(),
    finder = useRef();
  const [fit, setFit] = useState(""),
    [inStock, stock] = useState(false),
    [featured, feature] = useState(false);
  const story = theme?(a.image||"/themes/"+theme.id+"/hero.webp"):a.story || "/themes/atelier/story.webp";
  const route = (k) => resolveTarget(k, categories);
  const allowed = (k) =>
    shop.ts[k]?.enabled !== false && (k !== "deals" || shop.prices);
  const count = entries.reduce((s, r) => s + r.qty, 0);
  const catalog = shop.prices;
  const quick = useRef();
  const [quickId, selectQuick] = useState(null),
    [quickOption, selectOption] = useState(null);
  const garment = products.find((p) => p.id === quickId);
  const chosen =
    garment &&
    (garment.variants.find((v) => v.id === quickOption) || choice(garment));
  const href = (target, label) => {
    const category =
      label &&
      categories.find((c) => c.name.toLowerCase() === label.toLowerCase());
    if (!target && category) return url(route("category:" + category.id));
    return url(
      target && allowed(target) ? (route(target) ?? "products") : "products",
    );
  };
  const items = (p) => (p.variants.length ? p.variants : [p]);
  const picks = products.filter((p) => p.featured && choice(p).max);
  const latest = products.slice(0, 8);
  const customMenu=theme?[0,1,2,3,4,5].map(i=>({label:a["label"+i],target:a["nav"+i]})).filter(m=>m.target):[];
  const nav = customMenu.length?customMenu.filter(m=>allowed(m.target)&&route(m.target)!==null):(
    a.menu || [
      { target: "products" },
      { target: "deals" },
      { target: "about" },
      { target: "contact" },
    ]
  ).filter((m) => allowed(m.target) && route(m.target) !== null);
  const links = nav.map((m, i) => (
    <a key={i} href={url(route(m.target))}>
      {m.label ||
        labels[m.target] ||
        categories.find((c) => "category:" + c.id === m.target)?.name}
    </a>
  ));
  const name = shop.logo ? <img src={shop.logo} alt={shop.name} /> : shop.name;
  const wa = (text) =>
    "https://wa.me/" + digits + "?text=" + encodeURIComponent(text);
  function price(v) {
    return (
      catalog && (
        <span className="at-price">
          {money(v.price)} {v.old > v.price && <s>{money(v.old)}</s>}
        </span>
      )
    );
  }

  function displayed(p) {
    const matching = items(p).filter(
      (v) => (!fit || v.name === fit) && (page !== "deals" || v.old > v.price),
    );
    return matching.find((v) => v.max > 0) || matching[0] || choice(p);
  }
  function grid(list) {
    return (
      <div className="at-grid">
        {list.map((p) => {
          const v = displayed(p),
            path = url(
              "products/" +
                encodeURIComponent(p.slug) +
                (p !== v ? "?option=" + encodeURIComponent(v.id) : ""),
            );
          return (
            <article key={p.id}>
              <div className="at-shot">
                <a href={path} aria-label={p.name}>
                  {photo(p.images[0], p.name)}
                  {shop.sample && <span className="at-example">Sample</span>}
                  {p.images[1] && photo(p.images[1], "")}
                </a>
                {!shop.sample && heart(p)}
                <button
                  className="at-quick"
                  aria-label={"Quick view " + p.name}
                  onClick={() => {
                    selectQuick(p.id);
                    selectOption(v.id);
                    quick.current.showModal();
                  }}
                >
                  <ShoppingBag />
                  <span>Quick view</span>
                </button>
                {(!v.max || (catalog && v.old > v.price)) && (
                  <small>{!v.max ? "Sold out" : "Sale"}</small>
                )}
              </div>
              <a className="at-caption" href={path}>
                <strong>{p.name}</strong>
                {price(v)}
              </a>
              {p.variants.length > 0 && (
                <small>
                  {p.variants.length} option{p.variants.length > 1 ? "s" : ""}
                </small>
              )}
              {theme?.Compare&&<theme.Compare p={p}/>}
            </article>
          );
        })}
      </div>
    );
  }
  function collectionLinks() {
    return (
      <div className="at-collections">
        {categories.map((c) => {
          const img =
            c.image_url ||
            products.find((p) => p.category === c.id && p.images.length)
              ?.images[0];
          return (
            <a key={c.id} href={url(route("category:" + c.id))}>
              {img && photo(img, "")}
              <span>{c.name}</span>
              <ArrowUpRight />
            </a>
          );
        })}
      </div>
    );
  }
  function home() {
 if(theme)return <theme.Home {...{a,grid,money,sections,products,picks,categories,url,href,shop,digits,preview,allowed}}/>;
    return (
      <>
        <CampaignRail {...{ a, shop, href }} />
        <Offers {...{ a, products, href, url, money, catalog }} />
        <Lookbook {...{ a, href }} />
        {sections.show_categories !== false && categories.length > 0 && (
          <section className="at-wrap at-cats">
            <small>Shop by category</small>
            {collectionLinks()}
          </section>
        )}
        {products.length > 0 &&
          (sections.show_new_arrivals !== false ||
            (sections.show_featured !== false && picks.length > 0)) && (
            <section className="at-wrap at-band">
              <div className="at-row">
                <h2>
                  {featured || sections.show_new_arrivals === false
                    ? a.picks || "The edit"
                    : a.latest || "New arrivals"}
                </h2>
                {sections.show_new_arrivals !== false &&
                  sections.show_featured !== false &&
                  picks.length > 0 && (
                    <button
                      className="at-under"
                      onClick={() => feature(!featured)}
                    >
                      {featured
                        ? a.latest || "New arrivals"
                        : a.picks || "The edit"}
                    </button>
                  )}
                <a className="at-under" href={url("products")}>
                  View all <ArrowUpRight />
                </a>
              </div>
              {grid(
                featured || sections.show_new_arrivals === false
                  ? picks.slice(0, 8)
                  : latest,
              )}
            </section>
          )}
        <Voices {...{ a, href }} />
        {a.showStory !== false && (
          <section className="at-story">
            {photo(story, "")}
            <div>
              <small>{shop.name} / Journal</small>
              <h2>{a.storyTitle || "In the details."}</h2>
              <p>
                {a.storyCopy ||
                  "A well-cut collar, a soft drape, the finishing touch. Discover the items that bring a wardrobe together."}
              </p>
              <a
                className="at-under"
                href={url(allowed("about") ? "about" : "products")}
              >
                {allowed("about") ? "Our story" : "Shop all"} <ArrowRight />
              </a>
            </div>
          </section>
        )}
        <StyleDesk {...{ a, href, wa, digits, brands, products, url }} />
        <Services {...{ shop, url, wa, digits }} />
      </>
    );
  }
  function listing() {
    const sizes = [
      ...new Set(results.flatMap((p) => p.variants.map((v) => v.name))),
    ];
    const filtered = results.filter((p) =>
      items(p).some(
        (v) =>
          (!fit || v.name === fit) &&
          (!inStock || v.max > 0) &&
          (page !== "deals" || v.old > v.price),
      ),
    );

    if (catalog && sort !== "Featured")
      filtered.sort(
        (l, r) =>
          (displayed(l).price - displayed(r).price) *
          (sort === "Low to high" ? 1 : -1),
      );
    function chooseBrand(id) {
      setBrand(id);
      setFit("");
      const link = new URL(window.location.href);
      if (id) link.searchParams.set("brand", id);
      else link.searchParams.delete("brand");
      window.history.replaceState(window.history.state, "", link);
    }
    return (
      <section className="at-wrap at-band">
        <small>{shop.name} / Collection</small>
        <h1>{category?.name || labels[page] || "Collection"}</h1>
        {category?.description && <p>{category.description}</p>}
        <div className="at-filters">
          <input
            aria-label="Search collection"
            placeholder="Search items"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setFit("");
            }}
          />
          <select
            aria-label="Category"
            value={category?.id || ""}
            onChange={(e) =>
              location.assign(
                url(
                  e.target.value
                    ? route("category:" + e.target.value)
                    : "products",
                ),
              )
            }
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {(brand || brands.length > 1) && (
            <select
              aria-label={theme?"Brand":"Fashion label"}
              value={brand}
              onChange={(e) => chooseBrand(e.target.value)}
            >
              <option value="">All brands</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          )}
          {!!sizes.length && (
            <select
              aria-label={theme?"Option":"Size or colour"}
              value={fit}
              onChange={(e) => setFit(e.target.value)}
            >
              <option value="">All options</option>
              {sizes.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
          <label>
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => stock(e.target.checked)}
            />{" "}
            In stock
          </label>
          {catalog && (
            <select
              aria-label="Sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              {["Featured", "Low to high", "High to low"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}

          {(query || fit || brand || inStock || sort !== "Featured") && (
            <button
              className="at-under"
              onClick={() => {
                chooseBrand("");
                setQuery("");
                stock(false);
                setSort("Featured");
                const link = new URL(window.location.href);
                link.searchParams.delete("q");
                link.searchParams.delete("search");
                window.history.replaceState(window.history.state, "", link);
              }}
            >
              Clear filters
            </button>
          )}
          <span aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "piece" : "items"}
          </span>
        </div>
        {filtered.length ? (
          grid(filtered.slice(0, limit))
        ) : (
          <div className="at-empty">
            {theme?<ShoppingBag/>:<Shirt />}
            <h2>
              {page === "wishlist" ? "No saved items yet" : "No items found"}
            </h2>
            <a href={url("products")}>Browse all items →</a>
          </div>
        )}
        {filtered.length > limit && (
          <button className="at-cta" onClick={() => more(limit + 24)}>
            Show more
          </button>
        )}
      </section>
    );
  }
  function detail() {
    const p = selected,
      v = option;
    const related = products
      .filter((i) => i.id !== p.id && choice(i).max > 0)
      .sort(
        (l, r) =>
          Number(l.category === p.category) - Number(r.category === p.category),
      )
      .slice(0, 4);
    return (
      <div className="at-wrap at-band">
        <a href={url("products")}>Shop all / {p.name}</a>
        <section className="at-detail">
          <div>
            <div className="at-main">
              {photo(p.images[image] || p.images[0], p.name)}
              <GalleryTools {...{ p, image, view, option }} />
              {!shop.sample && heart(p)}
            </div>
            {p.images.length > 1 && (
              <div className="at-thumbs">
                {p.images.map((src, i) => (
                  <button
                    key={src}
                    aria-label={"Image " + (i + 1)}
                    aria-pressed={i === image}
                    onClick={() => view(i)}
                  >
                    {photo(src, "")}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div>
            <small>
              {categories.find((c) => c.id === p.category)?.name || shop.name}
            </small>
            <h1>{p.name}</h1>
            {price(v)}
            {p.variants.length > 0 && (
              <>
                <h3>Select option · {v.name}</h3>
                <div className="at-options">
                  {p.variants.map((o) => (
                    <button
                      key={o.id}
                      disabled={!o.max}
                      aria-pressed={v.id === o.id}
                      onClick={() => {
                        pick(o.id);
                        setQty(1);
                      }}
                    >
                      {o.name}
                    </button>
                  ))}
                </div>
              </>
            )}
            <p>
              {shop.sample
                ? "Sample item · Not available for purchase"
                : v.max
                  ? "In stock"
                  : "Sold out"}
            </p>
            {v.max > 0 && shop.orders && (
              <div className="at-buy">
                {step(quantity, v.max, setQty)}
                <button
                  className="at-cta"
                  disabled={!ready || quantity > v.max}
                  onClick={() => add(v, quantity)}
                >
                  Add to bag <ShoppingBag />
                </button>
              </div>
            )}
            {!shop.sample && digits && (
              <a
                className="at-under"
                target="_blank"
                rel="noreferrer"
                href={wa(
                  "Hi, could you help me with " +
                    p.name +
                    (p.variants.length ? " (" + v.name + ")" : "") +
                    "?",
                )}
              >
                <MessageCircle />
                Ask about availability
              </a>
            )}
            {p.description && (
              <details open>
                <summary>
                  Product details <ChevronDown />
                </summary>
                <p>{p.description}</p>
              </details>
            )}
            {theme?<>{theme.Compare?<>{p.warranty&&<p>{p.warranty}</p>}<theme.Compare p={p}/></>:<theme.Details {...{a,p}}/>}</>:<><details>
              <summary>
                Size & fit <ChevronDown />
              </summary>
              <FitGuide a={a} />
            </details>
            <details>
              <summary>
                Fabric & care <ChevronDown />
              </summary>
              <p>
                {a.care ||
                  "Check the sewn-in label before washing, drying or ironing. Ask us about fabric composition and care instructions before ordering."}
              </p>
            </details>
            </>}
            <details>
              <summary>
                Delivery & returns <ChevronDown />
              </summary>
              <p>
                Pay for your items by bank transfer. Pay the courier separately
                on arrival.
              </p>
              <a className="at-under" href={url("returns")}>
                Read our returns policy
              </a>
            </details>
          </div>
        </section>
        {!!related.length && (
          <>
            <h2>{theme?"More to explore":"Wear it with"}</h2>
            {grid(related)}
          </>
        )}
      </div>
    );
  }
  function bag() {
    return (
      <section className="at-wrap at-band">
        <h1>Shopping bag ({count})</h1>
        {entries.map(({ product: p, option: v, qty }) => (
          <div key={v.id} className="at-bagline">
            <a
              href={url(
                "products/" +
                  encodeURIComponent(p.slug) +
                  (p !== v ? "?option=" + encodeURIComponent(v.id) : ""),
              )}
            >
              {photo(p.images[0], p.name)}
            </a>
            <div>
              {p.name}
              {p !== v && <p>{v.name}</p>}
              {qty > v.max && <p>Only {v.max} left</p>}
              {step(qty, v.max, (n) => change(v.id, n))}
            </div>
            {catalog && money(v.price * qty)}
            <button
              aria-label={"Remove " + p.name}
              onClick={() => change(v.id, 0)}
            >
              <Trash2 />
            </button>
          </div>
        ))}
        {entries.length ? (
          <div className="at-row">
            {catalog && <h2>Subtotal · {money(total)}</h2>}
            {shop.orders && entries.every((r) => r.qty <= r.option.max) && (
              <a className="at-cta" href={url("checkout")}>
                Checkout <ArrowRight />
              </a>
            )}
          </div>
        ) : (
          <p>Your bag is empty.</p>
        )}

        {entries.length > 0 && shop.orders && (
          <div className="at-paynote">
            <small>Before you check out</small>
            <p>
              Confirm your selected options. Sign in and transfer the item
              subtotal using your order reference. Upload the receipt for
              verification. Pay delivery separately to the courier on arrival.
            </p>
            <a href={url("delivery")} className="at-under">
              Delivery information <ArrowUpRight />
            </a>
          </div>
        )}
        <a className="at-under" href={url("products")}>
          Continue shopping
        </a>
        <BuyerHelp shop={shop} />
      </section>
    );
  }
  function info() {
    const [heading, ...parts] = infoPages(shop)[page] || [];

    if(theme?.info)theme.info(page,parts);
    else if (theme && page==="terms") parts[3]=["Models and options","Check the exact model, storage, colour and warranty details before placing an order."];
    else if (page === "terms")
      parts[3] = [
        "Size, colour & care",
        "Check the selected size, colour and measurements before placing your order. Screen settings can affect how colours appear. Follow the garment care label and see Returns & exchanges for help with a purchase.",
      ];
    if (page === "privacy") {
      parts[0] = [
        "Information you provide",
        "Your order includes contact and delivery details, selected items, notes and a bank transfer receipt. Shop staff review the receipt to verify your payment. Hide unrelated financial information before uploading.",
      ];
      parts[2] = [
        "Storage",
        "Staff can access order records in the shop database. This browser stores your bag and saved items. Recently viewed items stay in this tab until cleared or the session ends.",
      ];
    }
    if(theme&&!theme.info&&page==="faq")parts.unshift(["How can I check compatibility?","Send us your exact phone model and the accessory you want to use."]);
    else if (!theme && page === "faq")
      parts.unshift(
        [
          "How do I choose a size?",
          a.fit ||
            "Open Size & fit on a piece to check measurement guidance. Ask us for the exact measurements if you are between sizes.",
        ],
        [
          "Can I exchange a piece?",
          a.exchangeCopy ||
            "Check our exchange terms before ordering. For an existing order, contact the boutique with the order number and the size you need.",
        ],
      );
    const custom =
      page === "about"
        ? shop.ts.about?.body || shop.description || (theme?a.footer||theme.about||"Explore our mobile phones and accessories. Get in touch for help choosing your next device.":"")
        : a[page + "Text"];
    const text = custom
      ? custom.split(/\n\s*\n/).map((t) => {
          const [q, ...lines] = t.split("\n");
          return page === "faq" && lines.length
            ? [q, lines.join("\n")]
            : ["", t];
        })
      : page === "about"
        ? [
            [
              "",
              a.storyCopy ||
                "Explore our collection of everyday favourites. Contact us for help choosing a piece or finding your size.",
            ],
          ]
        : theme ? parts : page === "returns"
          ? [
              [
                "Before ordering",
                "Ask us for measurements and confirm exchange eligibility before placing your order.",
              ],
              [
                "Need an exchange?",
                "Contact us with the order number, item and reason. Keep tags and original packaging until you receive instructions.",
              ],
            ]
          : parts;
    return (
      <section className="at-wrap at-band at-info">
        <div>
          <small>{shop.name}</small>
          <h1>
            {page === "about"
              ? shop.ts.about?.title || labels.about
              : labels[page] || heading}
          </h1>
          {text.map(([h, p], i) =>
            page === "faq" && h ? (
              <details className="at-question" key={i}>
                <summary>
                  {h}
                  <ChevronDown />
                </summary>
                <p>{p}</p>
              </details>
            ) : (
              <article
                key={i}
                className={page === "delivery" && !custom ? "at-stage" : ""}
              >
                {page === "delivery" && !custom && <small>Step 0{i + 1}</small>}
                {h && <h3>{h.replace(/^0\d +/, "")}</h3>}
                <p>{p}</p>
              </article>
            ),
          )}

          <nav className="at-help-nav" aria-label="Explore the shop">
            {["products", "account", "delivery", "returns", "faq", "contact"]
              .filter((k) => k !== page && allowed(k))
              .map((k) => (
                <a className="at-under" key={k} href={url(k)}>
                  {k === "account" ? "Track my order" : labels[k]}{" "}
                  <ArrowUpRight />
                </a>
              ))}
          </nav>
          <BuyerHelp shop={shop} />
        </div>
        {photo(
          (page === "about" && shop.ts.about?.image_url) ||
            (!theme&&["faq", "returns"].includes(page)
              ? a.linen || "/themes/atelier/linen.webp"
              : story),
          "",
        )}
      </section>
    );
  }
  return (
    <div
      className={theme?"atelier "+theme.id:"atelier"}
      style={{ "--ink": /^#[0-9a-f]{6}$/i.test(a.ink) ? a.ink : theme?theme.ink||"#10172a":"#28261f" }}
    >
      <div className="at-ann">
        <span>{shop.announcement || (theme?theme.announcement||"Compare devices · Explore the latest arrivals":"New arrivals · Explore the collection")}</span>
      </div>
      {shop.sample && (
        <div className="at-sample">
          Sample collection · Preview only · These items are not for sale
        </div>
      )}
      {theme?<theme.Header {...{shop,name,url,count,drawer,links,digits,products}}/>:<header className="at-bar">
        <button
          className="at-hamb"
          aria-label="Menu"
          onClick={() => drawer.current.showModal()}
        >
          <Menu />
        </button>
        <nav>{links}</nav>
        <a className="at-word" href={url("")}>
          {name}
        </a>
        <div>
          <button
            aria-label="Search shop"
            onClick={() => finder.current.showModal()}
          >
            <Search />
          </button>
          <a href={url("wishlist")} aria-label="Saved items">
            <Heart />
          </a>
          <a href={url("account")} aria-label="My account">
            <UserRound />
          </a>
          <a href={url("cart")} aria-label={"Bag " + count}>
            <ShoppingBag />
            <span>{count}</span>
          </a>
        </div>
      </header>}
      <dialog
        className="at-quick-dialog"
        aria-label="Quick view"
        ref={quick}
        onClick={(e) => {
          if (e.target === e.currentTarget) quick.current.close();
        }}
      >
        <button
          aria-label="Close quick view"
          onClick={() => quick.current.close()}
        >
          <X />
        </button>
        {garment && (
          <section>
            <div className="at-quick-photo">
              {photo(garment.images[0], garment.name)}
            </div>
            <div>
              <small>{shop.name}</small>
              <h2>{garment.name}</h2>
              {shop.sample && <p>{theme?"Sample item":"Sample piece"} · Preview only</p>}
              {price(chosen)}
              {garment.variants.length > 0 && (
                <>
                  <h3>Choose an option</h3>
                  <div className="at-options">
                    {garment.variants.map((v) => (
                      <button
                        key={v.id}
                        aria-pressed={chosen.id === v.id}
                        disabled={!v.max}
                        onClick={() => selectOption(v.id)}
                      >
                        {v.name}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {!chosen.max ? (
                <p>Sold out</p>
              ) : (
                shop.orders && (
                  <button
                    className="at-cta"
                    disabled={!ready}
                    onClick={() => {
                      add(chosen, 1);
                      quick.current.close();
                    }}
                  >
                    Add to bag <ShoppingBag />
                  </button>
                )
              )}
              <a
                className="at-under"
                href={url(
                  "products/" +
                    encodeURIComponent(garment.slug) +
                    "?option=" +
                    chosen.id,
                )}
              >
                View details <ArrowUpRight />
              </a>
            </div>
          </section>
        )}
      </dialog>
      <dialog ref={drawer}>
        <button aria-label="Close" onClick={() => drawer.current.close()}>
          <X />
        </button>
        {links}
        <a href={url("account")}>My account</a>
        <a href={url("wishlist")}>Saved items</a>
        {collectionLinks()}
      </dialog>
      <dialog ref={finder}>
        <button aria-label="Close" onClick={() => finder.current.close()}>
          <X />
        </button>
        <form className="at-filters" action={url("products")}>
          <input
            autoFocus
            ref={search}
            name="q"
            placeholder="Search the collection"
            aria-label="Search items"
          />
          <button aria-label="Submit search">
            <ArrowRight />
          </button>
        </form>
        {collectionLinks()}
      </dialog>
      <main>
        {page === "home" ? (
          home()
        ) : page === "product" ? (
          detail()
        ) : page === "cart" ? (
          ready && bag()
        ) : page === "account" ? (
          <div className="nl at-shared">
            <Account shop={shop} url={url} products={products} money={money} />
          </div>
        ) : ["checkout", "contact"].includes(page) ? (
          ready && (
            <div className="nl at-shared">
              <Forms
                {...{ shop, url, page, total, money, clear }}
                cart={entries}
              />
            </div>
          )
        ) : ["products", "deals", "category", "wishlist", "brands"].includes(
            page,
          ) ? (
          listing()
        ) : (
          info()
        )}

        {!shop.sample &&
          !preview &&
          ["product", "home", "cart", "wishlist"].includes(page) && (
            <Recent {...{ shop, selected, products, url }} />
          )}
      </main>
      <footer className="at-foot">
        <div>
          <div className="at-word">{name}</div>
          <p>{a.footer || shop.tagline || shop.description || (theme?theme.about||"Phones, wearables and everyday accessories.":"")}</p>
        </div>
        <div>
          <small>Customer care</small>
          {["delivery", "returns", "faq", "contact", "account"]
            .filter(allowed)
            .map((k) => (
              <a key={k} href={url(k)}>
                {labels[k]}
              </a>
            ))}
        </div>
        <div>
          <small>Visit & connect</small>
          {shop.phone && <a href={"tel:" + shop.phone}>{shop.phone}</a>}
          {shop.email && <a href={"mailto:" + shop.email}>{shop.email}</a>}
          {digits && (
            <a href={wa("Hi " + shop.name + ", I have a question.")}>
              WhatsApp ↗
            </a>
          )}
          <p>{shop.address}</p>
          <p>{shop.ts.contact?.hours}</p>
          {Object.entries(shop.ts.social).map(
            ([k, v]) =>
              v && (
                <a key={k} aria-label={k} href={v}>
                  {theme?<SocialIcon name={k}/>:k+" ↗"}
                </a>
              ),
          )}
        </div>
        <div className="at-end">
          <span>
            © {new Date().getFullYear()} {shop.name}
          </span>
          {["privacy", "terms"].map((k) => (
            <a key={k} href={url(k)}>
              {labels[k]}
            </a>
          ))}
          <a href="https://ceylonra.eu.cc/">
            POS with a Built-in Website by Ceylonra
          </a>
        </div>
      </footer>
      {theme?.tray}
      {notice && (
        <div className="at-toast" role="status">
          {notice.message === "Added to cart" ? "Added to bag" : notice.message}
          <a href={url("cart")}>View bag →</a>
          <button aria-label="Dismiss" onClick={() => notify(null)}>
            <X />
          </button>
        </div>
      )}
    </div>
  );
}
