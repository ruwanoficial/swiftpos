import {MARKETING_ORIGIN} from "@/lib/utils/domains.mjs"
import illustration from "./ceylonra-shop.webp";
import MarketingPage from "@/components/marketing/MarketingPage";
import {
  ArrowRight,
  Check,
  Play,
  Plus,
  MessageCircle,
  Sun,
} from "lucide-react";
import { PLAN_LIMITS } from "@/lib/billing-plans.mjs";
import ShopDemo from "@/components/marketing/ShopDemo";

const title="Ceylonra | POS System & Online Store for Sri Lanka"
const description="Manage sales, inventory, receipts and online orders in one Sri Lankan POS system. Launch a shop website, track stock across channels and try Ceylonra free for 3 days."
export const metadata={
 title:{absolute:title},description,
 alternates:{canonical:MARKETING_ORIGIN},
 openGraph:{type:"website",siteName:"Ceylonra",title,description,url:MARKETING_ORIGIN,locale:"en_LK",images:[{url:illustration.src,width:illustration.width,height:illustration.height,alt:"Ceylonra retail shop"}]},
 twitter:{card:"summary_large_image",title,description,images:[illustration.src]},
 robots:{index:true,follow:true}
}
const schema={"@context":"https://schema.org","@graph":[
 {"@type":"Organization","@id":MARKETING_ORIGIN+"/#organization",name:"Ceylonra",url:MARKETING_ORIGIN,areaServed:"Sri Lanka",telephone:"+94773705634"},
 {"@type":"WebSite",name:"Ceylonra",url:MARKETING_ORIGIN,inLanguage:"en-LK",publisher:{"@id":MARKETING_ORIGIN+"/#organization"}},
 {"@type":"SoftwareApplication",name:"Ceylonra",applicationCategory:"BusinessApplication",operatingSystem:"Web",description,url:MARKETING_ORIGIN,offers:{ "@type":"Offer",priceCurrency:"LKR",price:PLAN_LIMITS.starter.monthly_price}}
]}

const answers = [
  [
    "What happens during the free trial?",
    "You get three days to set up your shop, add products and try the register and online store. No card is required. Sales pause when the trial ends. Upgrade in Settings → Billing within seven more days or your shop and its data will be permanently deleted. A pending payment pauses deletion during review.",
  ],
  [
    "How do I pay for my subscription?",
    "Choose a plan under Settings → Billing. Use the bank details shown there, then upload your transfer slip and reference for manual approval.",
  ],
  [
    "Can I use my own domain?",
    "Yes. Add the address in your storefront settings and contact us to connect it to our hosting. You can keep your staff sign-in separate from your public shop.",
  ],
  [
    "Do I need special hardware?",
    "Start with a browser on your computer. You can add a barcode scanner and a thermal printer as your counter gets busier.",
  ],
  [
    "What if the internet goes down?",
    "An already loaded register can queue offline sales on the same device. Reconnect and check that they have synced before closing the browser or clearing local data. Your online store needs a connection to receive updates.",
  ],
];
const wa =
  "https://wa.me/94773705634?text=Hi%20Ceylonra%2C%20I%27d%20like%20a%20Ceylonra%20demo.";
export default function HomePage() {
  return (
    <MarketingPage>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
      <section className="cr-wrap cr-hero">
        <div className="cr-pitch">
          <div className="cr-label">
            <Sun /> Made for Sri Lankan businesses
          </div>
          <h1>
            Sell in-store.
            <br />
            <em>
              Sell{" "}
              <span>
                online.
                <svg
                  viewBox="0 0 300 22"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 17Q118 -9 285 8L299 14Q154 5 13 21Z"
                    fill="currentColor"
                  />
                </svg>
              </span>
            </em>
          </h1>
          <p>
            Run your counter and website from one POS. Sell a product in your
            shop and the stock updates online, automatically.
          </p>
          <div className="cr-ctas">
            <a className="cr-btn" href="/register">
              Start free trial <ArrowRight />
            </a>
            <a className="cr-btn cr-ghost" href="#features">
              <Play size={16} fill="currentColor" />
              Try the demo
            </a>
          </div>
          <small>
            3 days free <i /> No credit card required
          </small>
        </div>
        <img
          className="cr-art"
          width="1402"
          height="1122"
          fetchPriority="high"
          src={illustration.src}
          alt="A shopkeeper at the register of a Sri Lankan corner shop with a striped awning and an orange tuk-tuk outside"
        />
      </section>
      <ShopDemo />
      <section className="cr-prices" id="pricing">
        <div className="cr-wrap">
          <div className="cr-label">Monthly pricing</div>
          <h2>
            Pick a plan that <em>fits.</em>
          </h2>
          <p>
            Every plan includes your POS, online store, quotations and invoices.
          </p>
          <div className="cr-plans">
            {Object.entries(PLAN_LIMITS).map(([name, plan]) => (
              <article key={name}>
                <h3>{name}</h3>
                <strong>
                  Rs. {plan.monthly_price.toLocaleString("en-US")}
                </strong>{" "}
                / month
                <ul>
                  {[
                    plan.max_products
                      ? plan.max_products.toLocaleString("en-US") + " products"
                      : "Unlimited products",
                    plan.max_staff + " staff accounts",
                    plan.max_locations +
                      (plan.max_locations === 1 ? " location" : " locations"),
                  ].map((t) => (
                    <li key={t}>
                      <Check size={17} />
                      {t}
                    </li>
                  ))}
                </ul>
                <a href={name === "enterprise" ? "/contact" : "/register"}>
                  {name === "enterprise" ? "Talk to us" : "Start free trial"}{" "}
                  <ArrowRight size={18} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="faq" className="cr-wrap cr-faq">
        <div>
          <div className="cr-label">Questions & answers</div>
          <h2>
            Before you <em>start.</em>
          </h2>
          <a href={wa} className="cr-btn cr-ghost">
            <MessageCircle />
            Ask on WhatsApp
          </a>
        </div>
        <div>
          {answers.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </MarketingPage>
  );
}
