import { useState, useMemo, useEffect } from "react";
import {
  Gauge,
  CarFront,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  MessageCircle,
  Settings2,
  Pause,
  Play,
  Search,
  Disc3,
  Boxes,
  ShieldCheck,
} from "lucide-react";
import Atelier from "./Atelier";
import { SignalHeader } from "./Signal";
import { pages } from "./signal.mjs";
import { art, defaults, vehicleRows, matchesPart } from "./torque.mjs";
import "./torque.css";
function Header(props) {
  return (
    <SignalHeader
      {...props}
      Icon={Gauge}
      placeholder="Search by part name or number"
      match={matchesPart}
    />
  );
}
function Code({ p }) {
  return p.sku ? <span className="tq-code">Part no. {p.sku}</span> : null;
}
function Details({ a, p, digits, shop, option }) {
  return (
    <section className="tq-detail">
      <Code p={p} />
      {p.warranty && <p>{p.warranty}</p>}
      <h3>
        <ShieldCheck />
        Check before ordering
      </h3>
      <p>{a.note || defaults.note}</p>
      {digits && !shop.sample && (
        <a
          href={
            "https://wa.me/" +
            digits +
            "?text=" +
            encodeURIComponent(
              "Please check compatibility for " +
                p.name +
                (p.sku ? " (" + p.sku + ")" : "") +
                (p.variants.length ? " · " + option.name : "") +
                ". My vehicle is ",
            )
          }
        >
          <MessageCircle />
          Check this part on WhatsApp
        </a>
      )}
    </section>
  );
}
function info(page, parts) {
  if (page === "terms")
    parts[3] = [
      "Part references and compatibility",
      "Verify the exact part number and vehicle specification before purchasing. Some model years have more than one engine or trim.",
    ];
  if (page === "faq")
    parts.unshift(
      [
        "Where can I find my part number?",
        "Check the marking on your existing part or its original packaging. Send a clear photo if you need help identifying it.",
      ],
      [
        "Does a vehicle match guarantee compatibility?",
        "No. Check the engine, trim, production date and original reference with the shop before placing an order.",
      ],
    );
  if (page === "returns")
    parts[1] = [
      "Before fitting a part",
      "If the reference or specification looks different, keep the part unused and contact us with the order number and photos of both labels.",
    ];
}
const unique = (list) => [...new Set(list)].sort();
function Finder({ products, grid, url, a }) {
  const all = useMemo(
    () => vehicleRows(products, a),
    [products, a.vehicleTypes, a.legacyType],
  );
  const types = unique(all.map((r) => r.type));
  return (
    <VehicleForm
      key={JSON.stringify(types)}
      {...{ types, all, grid, url, a }}
    />
  );
}
function VehicleForm({ types, all, grid, url, a }) {
  const [type, setType] = useState(types.length === 1 ? types[0] : "");
  const rows = all.filter((r) => r.type === type);
  const [make, setMake] = useState(""),
    [model, setModel] = useState(""),
    [year, setYear] = useState(""),
    [show, setShow] = useState(false);
  const models = rows.filter((r) => r.make === make);
  const group = models.filter((r) => r.model === model);
  const years = unique(
    group.flatMap((r) =>
      Array.from({ length: r.end - r.start + 1 }, (_, i) => r.start + i),
    ),
  ).reverse();
  const results = [
    ...new Set(
      group.filter((r) => year >= r.start && year <= r.end).map((r) => r.p),
    ),
  ];
  const field = (label, value, options, change) => (
    <label>
      {label}
      <select
        value={value}
        disabled={!options.length}
        onChange={(e) => {
          change(e.target.value);
          setShow(false);
        }}
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
  return (
    <section className="tq-finder">
      {all.length ? (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setShow(true);
            }}
          >
            <h2>
              <CarFront />
              {a.finderTitle || defaults.finderTitle}
            </h2>
            {types.length > 1 &&
              field("Vehicle type", type, types, (v) => {
                setType(v);
                setMake("");
                setModel("");
                setYear("");
              })}
            {field("Make", make, unique(rows.map((r) => r.make)), (v) => {
              setMake(v);
              setModel("");
              setYear("");
            })}
            {field("Model", model, unique(models.map((r) => r.model)), (v) => {
              setModel(v);
              setYear("");
            })}
            {field("Year", year, years, setYear)}
            <button className="tq-btn" disabled={!year}>
              Find parts <Search />
            </button>
          </form>
          {show && (
            <div aria-live="polite">
              <h3>
                {type} · {make} {model} · {year} · {results.length} listed
              </h3>
              <p>{a.note || defaults.note}</p>
              {grid(results)}
              <button
                onClick={() => {
                  setType(types.length === 1 ? types[0] : "");
                  setMake("");
                  setModel("");
                  setYear("");
                  setShow(false);
                }}
              >
                Clear vehicle
              </button>
            </div>
          )}
        </>
      ) : (
        <form action={url("products")}>
          <h2>
            <Settings2 />
            Know your part number?
          </h2>
          <input
            name="q"
            aria-label="Part number"
            placeholder="Enter a part number or keyword"
            required
          />
          <button className="tq-btn">
            Search <Search />
          </button>
        </form>
      )}
    </section>
  );
}
function Home({
  shop,
  grid,
  products,
  picks,
  categories,
  sections,
  a,
  url,
  href,
  preview,
  digits,
  allowed,
}) {
  const [second, slide] = useState(false),
    [paused, pause] = useState(false);
  useEffect(() => {
    if (
      preview ||
      paused ||
      a.slider === false ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = setInterval(() => slide((v) => !v), 8000);
    return () => clearInterval(timer);
  }, [preview, paused, a.slider]);
  const k = second && a.slider !== false ? "2" : "",
    copy = (key) => a[key] || defaults[key];
  const target = (key, pattern) => {
    const c = pattern && categories.find((c) => pattern.test(c.name));
    return href(a[key] || (c ? "category:" + c.id : "products"));
  };
  const featured =
    sections.show_featured === false
      ? []
      : (picks.length ? picks : products).slice(0, 4);
  const latest = products.filter((p) => !featured.includes(p)).slice(0, 4);
  const reviews = (a.reviews || "")
    .split("\n")
    .map((s) => s.split("|"))
    .filter((x) => x[1]?.trim());
  function shelf(title, list) {
    return (
      list.length > 0 && (
        <section className="tq-shelf">
          <div>
            <h2>{title}</h2>
            <a href={url("products")}>
              All parts <ArrowRight />
            </a>
          </div>
          {grid(list)}
        </section>
      )
    );
  }
  function change() {
    slide(!second);
    pause(true);
  }
  return (
    <>
      <section className={"tq-hero" + (k ? " tq-other" : "")}>
        <img
          key={k}
          src={a["image" + k] || art + (k ? "filter" : "hero") + ".webp"}
          alt=""
        />
        <div key={"caption" + k}>
          <small>{copy("tag" + k)}</small>
          <h1>{copy("title" + k)}</h1>
          <p>{copy("intro" + k)}</p>
          <a
            className="tq-btn"
            href={target("target" + k, k ? /filter|service/i : null)}
          >
            {copy("cta" + k)}
            <ArrowRight />
          </a>
          {a.slider !== false && (
            <aside>
              <button aria-label="Previous slide" onClick={change}>
                <ChevronLeft />
              </button>
              0{k ? 2 : 1} / 02
              <button aria-label="Next slide" onClick={change}>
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
        </div>
      </section>
      <div className="tq-wrap">
        {a.finder !== false && <Finder {...{ products, grid, url, a }} />}
        {!!categories.length && sections.show_categories !== false && (
          <section>
            <h2>{copy("collections")}</h2>
            <nav className="tq-cats">
              {categories.map((c) => {
                const image =
                  c.image_url ||
                  products.find((p) => p.category === c.id && p.images.length)
                    ?.images[0];
                return (
                  <a key={c.id} href={href("category:" + c.id)}>
                    {image ? <img src={image} alt="" /> : <Boxes />}
                    {c.name}
                  </a>
                );
              })}
            </nav>
          </section>
        )}
        {shelf(copy("featured"), featured)}
        {a.promos !== false && (
          <section className="tq-promos">
            {["", "2"].map((suffix, i) => (
              <a
                key={i}
                href={target(
                  "link" + suffix,
                  i ? /shock|suspension/i : /brak/i,
                )}
              >
                <img
                  src={
                    a["banner" + suffix] ||
                    art + (i ? "shock" : "brake") + ".webp"
                  }
                  alt=""
                />
                <small>Parts spotlight / 0{i + 1}</small>
                <h2>{copy("promo" + suffix)}</h2>Explore <ArrowRight />
              </a>
            ))}
          </section>
        )}
        {shelf(copy("latest"), latest)}
        {a.support !== false &&
          (digits || allowed("contact") || shop.phone) && (
            <section className="tq-help">
              <Disc3 />
              <div>
                <h2>{copy("help")}</h2>
                <p>{copy("body")}</p>
              </div>
              <a
                className="tq-btn"
                href={
                  digits
                    ? "https://wa.me/" + digits
                    : allowed("contact")
                      ? url("contact")
                      : "tel:" + shop.phone
                }
              >
                <MessageCircle />
                {digits ? "WhatsApp" : "Contact us"}
              </a>
            </section>
          )}
        {!!reviews.length && (
          <section className="sg-reviews">
            <h2>Customer feedback</h2>
            {reviews.map(([name, quote], i) => (
              <blockquote key={i}>
                “{quote}”<cite>{name}</cite>
              </blockquote>
            ))}
          </section>
        )}
      </div>
    </>
  );
}
const theme = {
  id: "torque",
  classes: "signal torque",
  ink: "#17191c",
  pages: { ...pages, products: "All parts", deals: "Parts offers" },
  Home,
  Header,
  Code,
  Details,
  info,
  announcement:
    "Have a part number? Search the catalogue or ask our parts desk",
  about: defaults.footer,
};
export default function Torque(props) {
  return <Atelier {...props} theme={theme} />;
}
