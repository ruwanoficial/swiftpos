import { Brand, display } from "./CeylonraBrand";
import { ArrowUpRight, Menu } from "lucide-react";
import { getPlatformSetting } from "@/lib/platform";
import "@/app/ceylonra.css";
const links = [
  ["Features", "#features"],
  ["Online store", "#storefront"],
  ["Pricing", "#pricing"],
  ["Hardware", "/hardware"],
  ["FAQ", "#faq"],
];
export default async function MarketingPage({ children, hardware = false }) {
  const logo = await getPlatformSetting("marketing_logo_url");
  const nav = links.map(([title, path]) => (
    <a
      key={path}
      href={hardware && path.startsWith("#") ? "/" + path : path}
      aria-current={hardware && path === "/hardware" ? "page" : undefined}
    >
      {hardware && path === "#pricing" ? "Plans" : title}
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
      <main>{children}</main>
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
