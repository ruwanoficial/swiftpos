import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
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
