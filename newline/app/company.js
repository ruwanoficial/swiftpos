"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Truck,
  Building2,
  Wrench,
  MapPin,
  Star,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { products, money, productSlugs } from "./catalog";
import { Announcement, RepairStory } from "./stories";
import OrderForm from "./order";
export const google = "https://share.google/ARrb3Jp2xiFJ1T4MC";
const brands = {
  Asus: "ASUS",
  Msibusiness: "MSI",
  Corsair: "Corsair",
  Intel: "Intel",
  Amd: "AMD",
  Samsung: "Samsung",
  Dell: "Dell",
  Nvidia: "NVIDIA",
  Coolermaster: "Cooler Master",
  Acer: "Acer",
  Lenovo: "Lenovo",
  Nzxt: "NZXT",
  Hp: "HP",
  Razer: "Razer",
  Kingstontechnology: "Kingston",
};
export function findBrand(query) {
  const text = query.toLowerCase().trim();
  return Object.values(brands).find(
    (name) =>
      text === name.toLowerCase() || text.startsWith(name.toLowerCase() + " "),
  );
}
export function TopBar() {
  return (
    <div className="utility">
      <div className="wrap">
        <a href="/contact">
          <MapPin /> Minuwangoda
        </a>
        <Announcement />
        <a href="/business">
          <Building2 />
          Business sales
        </a>
        <a href="/repairs">
          <Wrench />
          Repairs
        </a>
      </div>
    </div>
  );
}
export function Promotions() {
  return (
    <section className="promos" aria-label="Special offers">
      {[
        [1, "Vector 15", "Gaming laptop", "vector"],
        [6, "Glide Wireless", "Gaming mouse", "glide"],
      ].map(([id, name, type, image]) => {
        const [, , , price, old] = products[id];
        if (!old || old <= price) return null;
        return (
          <a
            className={"promo " + image}
            href={"/" + productSlugs[id]}
            key={id}
          >
            <small>Save {money(old - price)}</small>
            <h2>{name}</h2>
            <p>{type}</p>
            <strong>
              Shop deal <ArrowRight />
            </strong>
          </a>
        );
      })}
    </section>
  );
}
export function Brands({ full = false }) {
  const rail = useRef();
  function slide(direction) {
    rail.current.scrollBy({
      left: direction * rail.current.clientWidth * 0.84,
      behavior: "smooth",
    });
  }
  return (
    <section className={"brands " + (full ? "allbrands" : "group")}>
      <div className="row">
        {full ? <h1>Brand directory</h1> : <h2>Explore Brands</h2>}
        {!full && (
          <div className="rail-actions">
            <a className="link" href="/brands">
              All brands <ArrowRight />
            </a>
            <button aria-label="Previous brands" onClick={() => slide(-1)}>
              <ChevronLeft />
            </button>
            <button aria-label="More brands" onClick={() => slide(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      {full && (
        <p>
          Choose a brand to check model availability, pricing and lead times
          with our sales team.
        </p>
      )}
      <div className="logos" ref={rail}>
        {Object.entries(brands).map(([file, name]) => (
          <a
            key={file}
            href={"/contact?brand=" + encodeURIComponent(name)}
            title={"Ask about " + name}
            aria-label={"Ask about " + name}
          >
            <img alt={name} src={"/brands/" + file + ".svg"} />
            {file === "Corsair" && <b>CORSAIR</b>}
            {full && (
              <small>
                {name} <ArrowUpRight />
              </small>
            )}
          </a>
        ))}
      </div>
    </section>
  );
}
export function Office({ full = false }) {
  return (
    <section className="office">
      <div className="kicker">Newline for business</div>
      {full ? <h1>Business IT enquiries</h1> : <h2>Equip your team.</h2>}
      <p>
        From a single workstation to a full office rollout, tell us what your
        team needs. We’ll help you choose hardware and prepare a quote.
      </p>
      <a className="primary" href={full ? "#customer" : "/business"}>
        Request a quote <ArrowRight />
      </a>
    </section>
  );
}
export function Service({ business }) {
  return (
    <>
      {business ? <Office full /> : <RepairStory full />}
      <div className="two service">
        <OrderForm subject={business ? "Business quote" : "Repair"} />
        <div className="panel summary">
          <div className="kicker">
            {business ? "Procurement" : "Technical support"}
          </div>
          <h2>{business ? "Planning a purchase?" : "Before your visit"}</h2>
          <p>
            {business
              ? "Include the number of users, preferred models, software requirements, budget and delivery location."
              : "Include the device model, fault symptoms and any recent changes. Keep passwords and personal files out of your message. Back up your data before bringing your device in."}
          </p>
          <p>
            {business
              ? "We’ll call to discuss availability and alternatives. Requesting a quote does not place an order."
              : "We’ll call to discuss your repair and arrange a visit to our Minuwangoda shop."}
          </p>
          <a className="link" href="tel:+94771110207">
            077 111 0207
          </a>
          <a className="link" href="mailto:info@newline.lk">
            info@newline.lk
          </a>
        </div>
      </div>
    </>
  );
}
export function Reviews() {
  const [place, set] = useState(null);
  const area = useRef();
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      fetch("/api/reviews")
        .then((r) => (r.ok && r.status === 200 ? r.json() : null))
        .then(set)
        .catch(() => {});
    });
    observer.observe(area.current);
    return () => observer.disconnect();
  }, []);
  return (
    <section ref={area} id="reviews">
      {place?.reviews?.length > 0 && (
        <div className="reviews group panel">
          <div className="row">
            <div>
              <h2>
                <img width="24" height="24" src="/brands/Google.svg" alt="" />{" "}
                Google reviews
              </h2>
              {place?.rating && (
                <p>
                  <Star fill="currentColor" />
                  {place.rating} / 5 · {place.userRatingCount} reviews
                </p>
              )}
            </div>
            <a
              className="primary"
              target="_blank"
              rel="noopener noreferrer"
              href={place?.googleMapsLinks?.reviewsUri || google}
            >
              View on Google <ArrowUpRight />
            </a>
          </div>
          {place?.reviews?.length > 0 && (
            <>
              <p>Reviews ordered by relevance</p>
              <div className="quotes">
                {place.reviews.map((r) => (
                  <div key={r.name}>
                    <a
                      href={r.authorAttribution.uri}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {r.authorAttribution.photoUri && (
                        <img
                          loading="lazy"
                          width="36"
                          height="36"
                          src={r.authorAttribution.photoUri}
                          alt=""
                        />
                      )}
                      {r.authorAttribution.displayName}
                    </a>
                    <span>
                      {r.rating} / 5 · {r.relativePublishTimeDescription}
                    </span>
                    <p>{r.originalText?.text}</p>
                    <a
                      className="link"
                      href={r.googleMapsUri}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View review <ArrowUpRight />
                    </a>
                  </div>
                ))}
              </div>
            </>
          )}
          {place && (
            <div className="attribution">
              Google Maps{" "}
              {place.attributions?.map((a) => (
                <a key={a.provider} href={a.providerUri}>
                  {a.provider}
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
