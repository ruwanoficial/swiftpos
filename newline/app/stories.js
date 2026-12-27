"use client";
import { useEffect, useState, useRef } from "react";
import {
  Phone,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Quote,
  Plus,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import { pages } from "./pages";
import { products, money, contact } from "./catalog";

const phone = "tel:+94771110207";
const chat = "https://wa.me/94771110207?text=";
export function WhatsApp({ topic }) {
  return (
    <a
      className="whatsapp"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
      target="_blank"
      rel="noopener noreferrer"
      href={
        chat +
        encodeURIComponent(
          "Hi Newline Computers, I’d like more information about " +
            (topic || "your products and repairs") +
            ".",
        )
      }
    >
      <img src="/whatsapp.svg" width="27" height="27" alt="" />
      <span>WhatsApp</span>
    </a>
  );
}
function Rotate({ items, delay, children, className }) {
  const [index, set] = useState(0),
    [paused, pause] = useState(false),
    [hover, hold] = useState(false);
  const start = useRef(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) pause(true);
    const stop = () => pause(motion.matches);
    motion.addEventListener("change", stop);
    return () => motion.removeEventListener("change", stop);
  }, []);
  useEffect(() => {
    if (paused || hover) return;
    const timer = setInterval(() => {
      if (!document.hidden) set((n) => (n + 1) % items.length);
    }, delay);
    return () => clearInterval(timer);
  }, [paused, hover, items.length, delay]);
  function move(n) {
    set((n + items.length) % items.length);
    pause(true);
  }
  return (
    <div
      className={className}
      onMouseEnter={() => hold(true)}
      onMouseLeave={() => hold(false)}
      onFocus={(e) => {
        if (e.target.tagName === "A") pause(true);
      }}
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - start.current;
        if (Math.abs(dx) > 60) move(index - Math.sign(dx));
      }}
    >
      {children(items[index], index, move)}
      <button
        className="motion"
        aria-label={(paused ? "Play " : "Pause ") + className}
        onClick={() => pause(!paused)}
      >
        {paused ? <Play /> : <Pause />}
      </button>
    </div>
  );
}
export function Announcement() {
  const saving = Math.max(
    ...products.map(([, , , price, old]) => (old ? old - price : 0)),
  );
  const items = [
    ["/repairs", "Laptop running slowly? Talk to our repair team"],
    ["/laptops", "Choosing a laptop? Get advice for your budget"],
    ["/delivery", "Pay in cash when your order arrives"],
  ];
  if (saving > 0)
    items.unshift([
      "/deals",
      "Save up to " + money(saving) + " on selected products",
    ]);
  return (
    <Rotate className="announcements" items={items} delay={6000}>
      {([url, text], index) => (
        <a key={index} href={url}>
          {text}
          <ArrowRight />
        </a>
      )}
    </Rotate>
  );
}
const slides = [
  [
    "Laptop specialists",
    "Your next",
    "laptop.",
    "Tell us what you do and what you want to spend. We’ll help you find the right fit.",
    "Explore laptops",
    "/laptops",
    "laptop",
  ],
  [
    "Service centre",
    "Repair before",
    "you replace.",
    "From slow startups to charging issues, talk to our team in Minuwangoda.",
    "Get repair help",
    "/repairs",
    "repair",
  ],
  [
    "Gaming desktops",
    "Built for",
    "game night.",
    "Explore complete gaming PCs for smooth frame rates and sharper detail.",
    "Shop gaming PCs",
    "/desktop-pcs",
    "hero",
  ],
];
export function Hero() {
  return (
    <Rotate className="showcase" items={slides} delay={8000}>
      {([label, a, b, copy, cta, url, image], index, move) => (
        <section
          className={"hero scene-" + image}
          aria-label="Featured collections"
        >
          <div
            className="scene"
            key={image}
            style={{ backgroundImage: "url(/" + image + ".webp)" }}
          />
          <div className="copy" key={index}>
            <div className="kicker">{label}</div>
            <h1>
              {a}
              <br />
              <em>{b}</em>
            </h1>
            <p>{copy}</p>
            <a className="primary" href={url}>
              {cta}
              <ArrowRight />
            </a>
          </div>
          <div className="slider row">
            <div>
              {slides.map(([name], n) => (
                <button
                  key={name}
                  aria-label={name}
                  aria-pressed={index === n}
                  onClick={() => move(n)}
                />
              ))}
            </div>
            <div>
              <button
                aria-label="Previous slide"
                onClick={() => move(index - 1)}
              >
                <ChevronLeft />
              </button>
              <button aria-label="Next slide" onClick={() => move(index + 1)}>
                <ChevronRight />
              </button>
            </div>
          </div>
        </section>
      )}
    </Rotate>
  );
}
export function RepairStory({ full = false }) {
  return (
    <section className="story">
      <img
        loading="lazy"
        src="/repair.webp"
        alt="Technician working on an open laptop"
      />
      <div>
        <div className="kicker">Repairs in Minuwangoda</div>
        <h2>
          Does it need fixing <em>or replacing?</em>
        </h2>
        <p>
          Sometimes a storage upgrade is all a slow laptop needs. Bring us your
          laptop or desktop and we’ll talk through the fault, repair options and
          cost so you can decide.
        </p>
        <div className="choices">
          <a href={full ? "#customer" : "/repairs"} className="primary">
            {full ? "Describe the problem" : "Explore repairs"} <ArrowRight />
          </a>
          <a href={phone}>
            <Phone />
            Call for advice
          </a>
        </div>
      </div>
    </section>
  );
}
export function Guidance() {
  return (
    <section className="guidance">
      <div>
        <div className="kicker">Newline Computers · Minuwangoda</div>
        <h2>
          Good advice. <em>Fair prices.</em>
        </h2>
      </div>
      <p>
        Buying a laptop for lectures, design work or gaming? We’ll compare the
        features that matter, explain the price difference and help you stay
        within budget.
      </p>
      <a href={phone} className="talk">
        <Phone />
        <span>
          Call for more info<strong>{contact.phone}</strong>
        </span>
      </a>
    </section>
  );
}
export function Testimonials() {
  const [items, list] = useState([]),
    [index, set] = useState(0);
  useEffect(() => {
    fetch("/api/feedback")
      .then((r) => (r.ok ? r.json() : []))
      .then(list)
      .catch(() => {});
  }, []);
  const current = items[index];
  return (
    <section className="feedback" id="feedback">
      <Quote />
      <div className="kicker">Customer reviews</div>
      {current ? (
        <figure key={current.id}>
          {current.rating && (
            <div className="stars" aria-label={current.rating + " out of 5"}>
              {"★".repeat(current.rating)}
              {"☆".repeat(5 - current.rating)}
            </div>
          )}
          <blockquote>“{current.quote}”</blockquote>
          <figcaption>{current.name}</figcaption>
        </figure>
      ) : (
        <>
          <h2>How was your visit?</h2>
          <p>
            Bought a laptop or had a repair with us? We’d love to hear how it
            went.
          </p>
        </>
      )}
      {items.length > 1 && (
        <div className="pager">
          <button
            aria-label="Previous review"
            onClick={() => set((index + items.length - 1) % items.length)}
          >
            <ChevronLeft />
          </button>
          {index + 1} / {items.length}
          <button
            aria-label="Next review"
            onClick={() => set((index + 1) % items.length)}
          >
            <ChevronRight />
          </button>
        </div>
      )}
      <a
        className="link"
        href={
          chat +
          encodeURIComponent(
            "Hi Newline Computers, I’d like to share my feedback.",
          )
        }
        target="_blank"
        rel="noreferrer"
      >
        Share feedback <ArrowUpRight />
      </a>
    </section>
  );
}
const intros = {
  about: [
    "Minuwangoda, Sri Lanka",
    "Local advice from your first laptop to your next upgrade.",
    "laptop",
  ],
  returns: [
    "After your purchase",
    "Let’s get your device working again.",
    "repair",
  ],
  delivery: [
    "From our shop to your door",
    "We confirm the delivery fee before your order leaves. Pay in cash when it arrives.",
    "laptop",
  ],
  terms: [
    "Shopping with us",
    "Ordering, payment and changes to your purchase.",
    "office",
  ],
  privacy: ["Your information", "What we collect and how we use it.", "office"],
  faq: ["Help centre", "Quick answers before and after you buy.", "repair"],
};
export function Info({ slug }) {
  const [title, ...sections] = pages[slug];
  const [label, lead, photo] = intros[slug];
  return (
    <>
      <section
        className="pageIntro"
        style={{ "--photo": "url(/" + photo + ".webp)" }}
      >
        <div className="kicker">{label}</div>
        <h1>{title}</h1>
        <p>{lead}</p>
      </section>
      <div className="reading">
        <div>
          {sections.map(([h, p], i) =>
            slug === "faq" ? (
              <details key={h} name="faq">
                <summary>
                  {h}
                  <Plus />
                </summary>
                <p>{p}</p>
              </details>
            ) : (
              <section key={h}>
                <span>0{i + 1}</span>
                <div>
                  <h2>{h.replace(/^0\d +/, "")}</h2>
                  <p>{p}</p>
                </div>
              </section>
            ),
          )}
        </div>
        <aside>
          <h3>Talk to our team</h3>
          <a href={phone}>
            <Phone />
            {contact.phone}
          </a>
          <p>
            <Clock /> Mon – Sat, 8 AM – 6 PM
            <br />
            Closed Sundays and Poya days
          </p>
          <a className="link" href="/contact">
            Contact us <ArrowRight />
          </a>
          <a className="link" href={slug === "faq" ? "/delivery" : "/faq"}>
            {slug === "faq"
              ? "Delivery information"
              : "Frequently asked questions"}{" "}
            <ArrowRight />
          </a>
        </aside>
      </div>
      {slug === "about" && <RepairStory />}
    </>
  );
}
export function Reveal() {
  useEffect(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.IntersectionObserver
    )
      return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            target.classList.add("arrived");
            observer.unobserve(target);
          }
        }),
      { rootMargin: "0px 0px 50px" },
    );
    document
      .querySelectorAll(
        ".store>.group,.story,.office,.feedback,.reading section,.promos,.guidance",
      )
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return null;
}
