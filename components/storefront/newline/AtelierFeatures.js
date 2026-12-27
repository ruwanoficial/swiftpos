import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Star,
  Pause,
  Play,
  Truck,
  Ruler,
  PackageCheck,
  MessageCircle,
} from "lucide-react";

export function CampaignRail({ a, shop, href }) {
  const [index, show] = useState(0),
    [paused, pause] = useState(false);
  const touch = useRef(null);
  const second = a.second !== false;
  const active = second && index === 1;
  useEffect(() => {
    if (
      !second ||
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = setTimeout(() => show((i) => 1 - i), 8500);
    return () => clearTimeout(timer);
  }, [second, paused, index]);
  function advance() {
    pause(true);
    show((i) => 1 - i);
  }
  return (
    <section
      className="at-cover"
      aria-label="Featured collections"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (
          second &&
          touch.current != null &&
          Math.abs(e.changedTouches[0].clientX - touch.current) > 65
        )
          advance();
        touch.current = null;
      }}
    >
      <img
        key={active ? "second" : "first"}
        src={
          active
            ? a.evening || "/themes/atelier/evening.webp"
            : a.cover || "/themes/atelier/cover.webp"
        }
        alt=""
        fetchPriority="high"
      />
      <div key={active ? "copy2" : "copy1"}>
        <small>
          {active
            ? a.secondLabel || "The evening edit"
            : a.eyebrow || "The new collection"}
        </small>
        <h1>
          {active
            ? a.secondTitle || "After hours."
            : a.heading || "Ease in motion."}
        </h1>
        <p>
          {active
            ? a.secondCopy ||
              "Fluid lines and deeper tones, from the last light to late evenings."
            : a.copy ||
              "Relaxed silhouettes. Natural textures. Made for the everyday."}
        </p>
        <a className="at-cta" href={href(active ? a.secondTarget : a.target)}>
          {active
            ? a.secondButton || "Explore the edit"
            : a.button || "Shop the collection"}
          <ArrowRight />
        </a>
      </div>
      {second && (
        <nav className="at-rail" aria-label="Campaign controls">
          <button aria-label="Previous campaign" onClick={advance}>
            <ArrowLeft />
          </button>
          <span>0{index + 1}</span>
          <i>
            <b style={{ transform: "translateX(" + index * 100 + "%)" }} />
          </i>
          <span>02</span>
          <button aria-label="Next campaign" onClick={advance}>
            <ArrowRight />
          </button>
          <button
            aria-label={paused ? "Play campaigns" : "Pause campaigns"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        </nav>
      )}
    </section>
  );
}

export function Lookbook({ a, href }) {
  if (a.lookbook === false) return null;
  const photos = [
    ["evening", "Dresses"],
    ["linen", "Linen"],
    ["story", "Accessories"],
  ];
  return (
    <section className="at-wrap at-look">
      <div className="at-row">
        <h2>{a.lookHeading || "Shop the edit"}</h2>
        <a className="at-under" href={href("products")}>
          Shop all <ArrowUpRight />
        </a>
      </div>
      <div>
        {photos.map(([key, label], i) => (
          <a key={key} href={href(a[key + "Link"], a[key + "Title"] || label)}>
            <img
              alt=""
              loading="lazy"
              src={a[key] || "/themes/atelier/" + key + ".webp"}
            />
            <span>
              <small>0{i + 1} / Collection</small>
              <strong>{a[key + "Title"] || label}</strong>
            </span>
            <ArrowUpRight />
          </a>
        ))}
      </div>
    </section>
  );
}

export function Services({ shop, url, wa, digits }) {
  return (
    <nav className="at-service" aria-label="Shopping help">
      <a href={url("delivery")}>
        <Truck />
        Courier delivery
      </a>
      <a href={url("account")}>
        <PackageCheck />
        Track your order
      </a>
      {digits ? (
        <a href={wa("Hi, can you help me choose a size?")}>
          <MessageCircle />
          Ask about sizing
        </a>
      ) : (
        <a href={url("returns")}>
          <Ruler />
          Returns & exchanges
        </a>
      )}
    </nav>
  );
}

export function Offers({ a, products, href, url, money, catalog }) {
  if (a.promos === false) return null;
  const cards = [1, 2].flatMap((n) => {
    const key = "offer" + n;
    if (!a[key + "Title"]?.trim()) return [];
    return [
      {
        title: a[key + "Title"],
        note: a[key + "Text"],
        label: a[key + "Label"] || "Special offer",
        image: a[key],
        link: href(a[key + "Link"] || "products"),
        cta: a[key + "Button"] || "Explore",
      },
    ];
  });
  if (catalog && a.autoSale !== false)
    for (const p of products) {
      const v = (p.variants.length ? p.variants : [p]).find(
        (x) => x.max > 0 && x.old > x.price,
      );
      if (!v) continue;
      cards.push({
        title: p.name,
        note: (
          <>
            {v !== p && v.name + " · "}
            {money(v.price)} <s>{money(v.old)}</s>
          </>
        ),
        label: "Save " + money(v.old - v.price),
        image: p.images[0],
        link: url(
          "products/" +
            encodeURIComponent(p.slug) +
            (v !== p ? "?option=" + encodeURIComponent(v.id) : ""),
        ),
        cta: "Shop this piece",
      });
      if (cards.length >= 6) break;
    }
  if (!cards.length) return null;
  return (
    <section className="at-offers" aria-label="Promotions">
      <div className="at-wrap">
        <div className="at-row">
          <h2>{a.offersHeading || "Boutique offers"}</h2>
          {catalog && cards.some((c) => c.cta === "Shop this piece") && (
            <a className="at-under" href={href("deals")}>
              All sale pieces <ArrowUpRight />
            </a>
          )}
        </div>
        <div className="at-scroll">
          {cards.map((card, i) => (
            <a key={i} href={card.link}>
              {card.image && <img loading="lazy" src={card.image} alt="" />}
              <div>
                <small>{card.label}</small>
                <strong>{card.title}</strong>
                <p>{card.note}</p>
                <span className="at-under">
                  {card.cta} <ArrowRight />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Voices({ a, href }) {
  const [index, set] = useState(0);
  if (a.testimonials === false) return null;
  const list = (a.reviews || []).filter(
    (r) => r.quote?.trim() && r.name?.trim(),
  );
  const i = index % list.length;
  const r = list[i];
  const link = /^https:\/\//i.test(a.reviewLink) ? a.reviewLink : null;
  if (!r && !link) return null;
  return (
    <section className="at-voices">
      <small>{a.reviewHeading || "From the fitting room"}</small>
      <div aria-live="polite">
        {r ? (
          <figure>
            {Number(r.rating) > 0 && (
              <div aria-label={r.rating + " out of 5 stars"}>
                {[1, 2, 3, 4, 5].slice(0, Number(r.rating)).map((n) => (
                  <Star aria-hidden key={n} fill="currentColor" />
                ))}
              </div>
            )}
            <blockquote>“{r.quote}”</blockquote>
            <figcaption>
              {r.name}
              {r.piece && " · " + r.piece}
            </figcaption>
          </figure>
        ) : (
          <h2>{a.reviewPrompt || "How did your pieces fit?"}</h2>
        )}
      </div>
      {list.length > 1 && (
        <div className="at-turn">
          <button
            aria-label="Previous review"
            onClick={() => set((i + list.length - 1) % list.length)}
          >
            <ArrowLeft />
          </button>
          {i + 1} / {list.length}
          <button
            aria-label="Next review"
            onClick={() => set((i + 1) % list.length)}
          >
            <ArrowRight />
          </button>
        </div>
      )}
      {link && (
        <a
          className="at-under"
          href={link}
          target="_blank"
          rel="noopener noreferrer"
        >
          {a.reviewButton || "Share your experience"} <ArrowUpRight />
        </a>
      )}
    </section>
  );
}

export function StyleDesk({ a, href, wa, digits, brands, products, url }) {
  const ids = new Set(products.map((p) => p.brand));
  const labels = brands.filter((b) => ids.has(b.id));
  return (
    <>
      {a.styling !== false && (
        <section className="at-wrap at-desk">
          <div>
            <small>{a.styleLabel || "Personal styling"}</small>
            <h2>{a.styleTitle || "What are you dressing for?"}</h2>
            <p>
              {a.styleCopy ||
                "Tell us the occasion, your usual size and the colours you love. Ask about a complete look or find a piece to go with something you already own."}
            </p>
            <a
              className="at-under"
              href={
                digits
                  ? wa(
                      a.styleMessage ||
                        "Hi, could you help me put together an outfit?",
                    )
                  : href("contact")
              }
            >
              {a.styleButton || "Ask the boutique"} <ArrowUpRight />
            </a>
          </div>
          <div>
            {[
              [
                "Size & fit",
                a.fit ||
                  "Ask us for garment measurements and compare them with a piece that fits you well.",
                "contact",
                "Ask about fit",
              ],
              [
                "Group & occasion wear",
                a.groupCopy ||
                  "Planning coordinated outfits for a wedding or event? Send your date, colour palette and sizes to check availability.",
                "contact",
                "Enquire about outfits",
              ],
              [
                "Exchanges",
                a.exchangeCopy ||
                  "Check the shop’s exchange terms before choosing your size.",
                "returns",
                "Read exchange terms",
              ],
            ].map(([title, text, target, cta]) => (
              <details key={title}>
                <summary>{title}</summary>
                <p>{text}</p>
                <a
                  className="at-under"
                  href={
                    target === "contact" && digits
                      ? wa(
                          "Hi, I have a question about " +
                            title.toLowerCase() +
                            ".",
                        )
                      : href(target)
                  }
                >
                  {cta} <ArrowRight />
                </a>
              </details>
            ))}
          </div>
        </section>
      )}
      {a.brandStrip !== false && labels.length > 0 && (
        <section className="at-wrap at-labels">
          <small>{a.brandsTitle || "Labels we carry"}</small>
          <div>
            {labels.map((b) => (
              <a
                key={b.id}
                href={url("products?brand=" + encodeURIComponent(b.id))}
              >
                {b.logo_url ? (
                  <img src={b.logo_url} loading="lazy" alt={b.name} />
                ) : (
                  b.name
                )}
              </a>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
