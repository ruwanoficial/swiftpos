import { Brand, display } from "@/components/marketing/CeylonraBrand";
import { getPlatformSetting } from "@/lib/platform";
import illustration from "../ceylonra-shop.webp";
import "../ceylonra.css";
export const metadata = {robots:{index:false,follow:false}, title: { absolute: "Ceylonra | Shop account" } };
export default async function AuthLayout({ children }) {
  const logo = await getPlatformSetting("marketing_logo_url");
  return (
    <div className={"cr-auth " + display.variable}>
      <div className="cr-auth-top">
        <Brand logo={logo} />
        <a href="/contact">Need help?</a>
      </div>
      <main>
        <aside>
          <img
            className="cr-art"
            src={illustration.src}
            width={1402}
            height={1122}
            alt=""
          />
          <p>
            Sell in-store. <em>Sell online.</em>
          </p>
        </aside>
        <div className="cr-account">{children}</div>
      </main>
    </div>
  );
}
