import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  Clock,
  Compass,
  Plus,
  Search,
  Package,
  ShoppingBag,
  Store,
  Heart,
  Layers,
  Palette,
  ScanLine,
  Smartphone,
  Ruler,
  Leaf,
  HelpCircle,
  RotateCcw,
  ShieldCheck,
  FileText,
} from "lucide-react";
import "./shop-guide.css";

const highlights = {
 haven:[[ShoppingBag,"Explore our range","See what’s available and compare your options."],[Heart,"Make a shortlist","Save items on this device and come back to them later."],[MessageCircle,"Talk to our team","Ask for a closer photo or check availability before you visit."]],
  atelier: [
    [
      Ruler,
      "Find your fit",
      "Compare the measurements of a favourite garment with the size guide on the product page.",
    ],
    [
      Layers,
      "Look closer",
      "Open a piece to explore its fabric, available colours and care notes.",
    ],
    [
      Heart,
      "Build a shortlist",
      "Save pieces as you browse, then return to your favourites before choosing a size.",
    ],
  ],
  signal: [
    [
      Smartphone,
      "Choose a model",
      "Start with what matters to you, from battery life to the camera and display.",
    ],
    [
      Layers,
      "Check the variant",
      "Choose storage and colour on the product page. Check the price for that particular option.",
    ],
    [
      ShieldCheck,
      "Check coverage",
      "Review the warranty details for your model or ask the team to confirm them.",
    ],
  ],
  torque:[[Search,"Start with the number","Look for the reference stamped on your original part or its packaging."],[Layers,"Match the specification","Compare the engine, trim and production year before selecting a variant."],[MessageCircle,"Check with the shop","Send a clear photo of the old part and its reference if you are unsure."]],
  soma: [
    [
      Palette,
      "Find a shade",
      "Look through the colour options and request a photo in natural light.",
    ],
    [
      Leaf,
      "Read the label",
      "Ask for current ingredients, directions and warnings for the exact product.",
    ],
    [
      Heart,
      "Build a routine",
      "Save your favourite products to revisit as you explore the collection.",
    ],
  ],
  freshmart: [
    [
      ShoppingBag,
      "Browse the aisles",
      "Look through each department and save what you need to your list.",
    ],
    [
      Leaf,
      "Choose fresh produce",
      "Select fruit and vegetables yourself when you visit the store.",
    ],
    [
      ScanLine,
      "At the counter",
      "Check quantities and the final total before paying in store.",
    ],
  ],
};
const profiles = {
 haven:["hero","Meet your local shop","Our online shelves are a way to explore the shop before you visit. Browse by category, save your favourites and ask our team about the details.","Tell us which item you’re interested in so we can check the right option."],
  newline: [
    "office",
    "Technology for home and work",
    "Tell us what you use your computer for, your budget and any parts you already own. We can help you check compatibility before you buy.",
    "For compatibility questions, include your device model and the part you’re considering.",
  ],
  atelier: [
    "story",
    "Inside the collection",
    "Explore our clothing and accessories, compare colours and ask us about measurements before choosing a fit.",
    "Send the item name and size for measurements, fabric details or a closer look at a colour.",
  ],
  signal: [
    "hero",
    "Find your next device",
    "Explore phones, wearables and accessories. Choose a colour and storage capacity, then check the warranty on the exact model.",
    "Tell us your phone model or budget for help with storage, compatibility and availability.",
  ],
  torque:["hero","Parts for your next repair","Explore replacement parts and service essentials. Search by part number or browse by department, then confirm the application with our team.","Include your vehicle make, model, year, engine and the part number when contacting us."],
  soma: [
    "hero",
    "A closer look at our collection",
    "Explore skincare, makeup, Ayurveda and home fragrances. Choose by shade, scent or pack size and request a label photo before ordering.",
    "Ask for a shade photo, current ingredient list or help putting together a gift.",
  ],
  freshmart: [
    "market",
    "Inside our market",
    "Browse the aisles online and save your shopping list. Choose fresh produce in person and check the final price at the counter.",
    "Ask what’s on the shelf today or check opening hours before you visit.",
  ],
  carepoint: [
    "counter",
    "Inside our pharmacy",
    "Browse everyday care products and save a list for your visit. Speak with our pharmacy team in person about medicines.",
    "For availability, share the product name and pack size. Please keep prescriptions and private health information out of messages.",
  ],
};
const labels = {
  products: "Browse products",
  wishlist: "Saved items",
  account: "Track an order",
  delivery: "Delivery & payment",
  faq: "Common questions",
  returns: "Returns",
  contact: "Contact us",
  about: "About us",
  privacy: "Privacy policy",
  terms: "Terms of use",
};
const icons = {
  products: ShoppingBag,
  wishlist: Heart,
  account: Package,
  delivery: Package,
  faq: HelpCircle,
  returns: RotateCcw,
  contact: MessageCircle,
  about: Store,
  terms: FileText,
  privacy: ShieldCheck,
};
export default function ShopGuide({
  shop,
  url,
  page,
  title,
  rows = [],
  categories = [],
  SocialIcon,
  children,
}) {
  const [q, search] = useState("");
  const ts = shop.ts,
    id = Object.hasOwn(profiles, ts.template) ? ts.template : "newline",
    a = ts[id] || {},
    contact = ts.contact || {};
  const market = id === "freshmart",
    care = id === "carepoint",
    local = market || care,
    about = page === "about",
    reach = page === "contact",
    faq = page === "faq";
  const [photo, headline, intro, advice] = profiles[id];
  const image =
    (reach && contact.image_url) ||
    (care && a.aboutPhoto) ||
    ts.about?.image_url ||
    (care
      ? a.cover
      : market
        ? a.hero
        : id === "atelier"
          ? a.story
          : id === "newline"
            ? null
            : a.image) ||
    (id==="haven"?"/themes/haven/hero.svg":"/themes/" + id + "/" + photo + ".webp");
  const location = contact.map_query?.trim() || shop.address?.trim();
  const maps = /^https:\/\//i.test(contact.maps_url?.trim())
    ? contact.maps_url.trim()
    : location
      ? "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(location)
      : null;
  const wa = shop.whatsapp?.replace(/\D/g, "").replace(/^0(?=\d{9}$)/, "94");
  const channels = [
    shop.phone && [
      Phone,
      care ? "Call the pharmacy" : "Call the shop",
      shop.phone,
      "tel:" + shop.phone,
    ],
    wa && [
      MessageCircle,
      "WhatsApp",
      "Start a conversation",
      "https://wa.me/" + wa,
    ],
    shop.email && [Mail, "Email", shop.email, "mailto:" + shop.email],
  ].filter(Boolean);
  const social = Object.entries(ts.social || {}).filter(([, v]) => v);
  const visible = (k) =>
    k !== page &&
    ts[k]?.enabled !== false &&
    ts.newline?.[k] !== false &&
    !(k === "delivery" && local) &&
    !(k === "account" && (care || (market && !shop.pickupEnabled)));
  const link = (k) => {
    const Icon = icons[k];
    return (
      <a key={k} href={url(k)}>
        <Icon />
        {k === "wishlist" && local
          ? "My shopping list"
          : k === "account" && market
            ? "My pickups"
            : labels[k]}
        <ArrowRight />
      </a>
    );
  };
  const browse = (
    <a className="gd-button" href={url("products")}>
      {market
        ? "Browse aisles"
        : care
          ? "Browse catalogue"
          : "Shop the collection"}
      <ArrowRight />
    </a>
  );
  const visit = !!(location || maps || contact.hours);
  const contacts = (
    <div className="gd-channels">
      {channels.map(([Icon, label, value, href]) => (
        <a key={label} href={href}>
          <Icon />
          <span>
            <small>{label}</small>
            {value}
          </span>
          <ArrowUpRight />
        </a>
      ))}
    </div>
  );
  const networks = social.length > 0 && (
    <div className="gd-social">
      <span>Follow {shop.name}</span>
      {social.map(([k, v]) => (
        <a key={k} aria-label={k} href={v} target="_blank" rel="noreferrer">
          <SocialIcon name={k} />
        </a>
      ))}
    </div>
  );
  const visitBlock = visit && (
    <section className="gd-visit">
      <div>
        <small>{shop.name}</small>
        <h2>{location || maps ? "Plan your visit" : "Opening hours"}</h2>
        {(shop.address || location) && (
          <p>
            <MapPin />
            {shop.address || location}
          </p>
        )}
        {contact.hours && (
          <p>
            <Clock />
            {contact.hours}
          </p>
        )}
        {maps && (
          <a className="gd-button" href={maps} target="_blank" rel="noreferrer">
            <Compass />
            Get directions
          </a>
        )}
      </div>
      {location && (
        <iframe
          loading="lazy"
          title={shop.name + " location"}
          src={
            "https://www.google.com/maps?q=" +
            encodeURIComponent(location) +
            "&output=embed"
          }
        />
      )}
    </section>
  );
  const story =
    (care && a.about) ||
    ts.about?.body ||
    shop.description ||
    (id === "atelier" && a.storyCopy) ||
    (care && rows.map((row) => row[1]).join("\n\n")) ||
    a.footer ||
    intro;
  const tips = highlights[id] || [];
  const customTips = ts.about?.highlights
    ?.trim()
    ?.split("\n")
    .map((line, i) => [
      tips[i % 3]?.[0] || Store,
      ...line.split("|").map((t) => t.trim()),
    ])
    .filter((t) => t[1] && t[2]);
  const points = customTips?.length ? customTips : tips;
  const results = rows.filter((row) =>
    row.join(" ").toLowerCase().includes(q.trim().toLowerCase()),
  );
  const heading = about
    ? ts.about?.title || title || "About us"
    : reach
      ? contact.title || "Get in touch"
      : title || labels[page];
  const links = [
    "products",
    "wishlist",
    "account",
    "delivery",
    "returns",
    "faq",
    "about",
    "contact",
    "terms",
    "privacy",
  ].filter(visible);
  return (
    <div className={"gd gd-" + id}>
      <div className="gd-path">
        <a href={url("")}>Home</a>
        <span>/</span>
        {heading}
      </div>
      {about || reach ? (
        <>
          <section className={"gd-hero" + (reach ? " gd-contact" : "")}>
            <div>
              <small>{shop.name}</small>
              <h1>{heading}</h1>
              {reach ? (
                <>
                  <p>{contact.intro || advice}</p>
                  {contacts}
                  {networks}
                  {!channels.length && !social.length && browse}
                </>
              ) : (
                <>
                  <p>{shop.tagline || headline}</p>
                  {browse}
                </>
              )}
            </div>
            <img src={image} alt="" />
          </section>
          {about && (
            <>
              <section className="gd-story">
                <div>
                  <small>Our story</small>
                  <h2>{shop.name}</h2>
                </div>
                <div>
                  {story.split(/\n\s*\n/).map((s, i) => (
                    <p key={i}>{s}</p>
                  ))}
                  {networks}
                </div>
              </section>
              {!!categories.length &&
                ts.sections?.show_categories !== false && (
                  <nav className="gd-collections" aria-label="Collections">
                    {categories.slice(0, 8).map((c) => (
                      <a
                        key={c.id}
                        href={url("category/" + encodeURIComponent(c.slug))}
                      >
                        {c.image_url && <img src={c.image_url} alt="" />}
                        {c.name}
                        <ArrowUpRight />
                      </a>
                    ))}
                  </nav>
                )}
              {ts.about?.showHighlights !== false && points.length > 0 && (
                <section className="gd-points">
                  {points.map(([Icon, t, body], i) => (
                    <div key={i}>
                      <Icon />
                      <h3>{t}</h3>
                      <p>{body}</p>
                    </div>
                  ))}
                </section>
              )}
              {children}
            </>
          )}
          {visitBlock}
          {reach && ts.locations?.length>0 && <section className="gd-talk">
           <h2>Store locations</h2>
           <div className="gd-channels">{ts.locations.map(l=><div key={l.name} style={{paddingBlock:16,overflowWrap:"anywhere"}}>
            <h3>{l.name}</h3>
            {l.address&&<a href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(l.address)} target="_blank" rel="noopener noreferrer"><MapPin/><span>{l.address}</span></a>}
            {l.phone&&<a href={"tel:"+l.phone.replace(/[^0-9+]/g,"")}><Phone/><span>{l.phone}</span></a>}
           </div>)}</div>
          </section>}
          {about && !!channels.length && (
            <section className="gd-talk">
              <h2>Talk to our team</h2>
              <p>{advice}</p>
              {contacts}
            </section>
          )}
        </>
      ) : (
        <>
          <section className="gd-banner">
            <div>
              <small>{shop.name}</small>
              <h1>{heading}</h1>
              {faq && rows.length > 1 && (
                <label>
                  <Search />
                  <input
                    type="search"
                    placeholder="Search questions"
                    aria-label="Search questions"
                    value={q}
                    onChange={(e) => search(e.target.value)}
                  />
                </label>
              )}
            </div>
            <img src={image} alt="" />
          </section>
          <div className="gd-reading">
            <section>
              {results.map(([h, p], i) =>
                faq && h ? (
                  <details key={h + i}>
                    <summary>
                      {h}
                      <Plus />
                    </summary>
                    <p>{p}</p>
                  </details>
                ) : (
                  <article key={i}>
                    {page === "delivery" && (
                      <b>{String(i + 1).padStart(2, "0")}</b>
                    )}
                    <div>
                      {h && <h2>{h.replace(/^0\d\s+/, "")}</h2>}
                      <p>{p}</p>
                    </div>
                  </article>
                ),
              )}
              {!results.length && q && (
                <p>
                  No matching questions.{" "}
                  <button onClick={() => search("")}>Clear search</button>
                </p>
              )}
            </section>
            <aside>
              <h2>Need help?</h2>
              <p>
                {page === "returns"
                  ? "Have your receipt and product details ready when you contact us."
                  : advice}
              </p>
              {contacts}
              {!channels.length && browse}
            </aside>
          </div>
        </>
      )}
      <nav className="gd-links" aria-label="Shop and support">
        {links.map(link)}
      </nav>
    </div>
  );
}
