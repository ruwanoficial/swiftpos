import illustration from "./ceylonra-shop.webp";
import { Brand, display } from "@/components/marketing/CeylonraBrand";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  Play,
  Menu,
  Plus,
  MessageCircle,
  Sun,
} from "lucide-react";
import { getPlatformSetting } from "@/lib/platform";
import { PLAN_LIMITS } from "@/lib/billing-plans.mjs";
import ShopDemo from "@/components/marketing/ShopDemo";
import "./ceylonra.css";

export const metadata = {
  title: { absolute: "Ceylonra | Point of sale & online stores for Sri Lanka" },
  description:
    "Run your shop with SwiftPOS by Ceylonra. Take payments at the counter, publish your online store and keep inventory in sync.",
};

const links = [
  ["Features", "#features"],
  ["Online store", "#storefront"],
  ["Pricing", "#pricing"],
  ["Hardware", "/hardware"],
  ["FAQ", "#faq"],
];
const answers = [
  [
    "What happens during the free trial?",
    "You get three days to set up your shop, add products and try the register and online store. No card is required. Choose a monthly plan in Settings → Billing when you’re ready.",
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
  "https://wa.me/94773705634?text=Hi%20Ceylonra%2C%20I%27d%20like%20a%20SwiftPOS%20demo.";
export default async function HomePage() {
  const logo = await getPlatformSetting("marketing_logo_url");
  const nav = links.map(([title, path]) => (
    <a key={path} href={path}>
      {title}
    </a>
  ));
  return (
    <div className={"ceylonra " + display.variable}>
      <header>
        <div className="cr-wrap cr-head">
          <Brand logo={logo} />
          <nav>{nav}</nav>
          <div className="cr-actions">
            <a href="/login">Sign in</a>
            <a className="cr-btn" href="/register">
              Start free trial <ArrowUpRight />
            </a>
          </div>
          <details className="cr-menu">
            <summary aria-label="Menu">
              <Menu />
            </summary>
            <nav>
              {nav}
              <a href="/register">Start free trial</a>
            </nav>
          </details>
        </div>
      </header>
      <main>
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
              Every plan includes your POS, online store, quotations and
              invoices.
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
                        ? plan.max_products.toLocaleString("en-US") +
                          " products"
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
      </main>
      <footer>
        <div className="cr-wrap">
          <Brand logo={logo} />
          <span>© {new Date().getFullYear()} Ceylonra · SwiftPOS</span>
          <a href="/about">About us</a>
          <a href="/contact">Contact</a>
          <a href="/login">
            Sign in <ArrowUpRight size={15} />
          </a>
        </div>
      </footer>
    </div>
  );
}
