import { getPlatformSetting } from "@/lib/platform";
import MarketingNav from "./MarketingNav";

export default async function MarketingNavServer() {
  const logoUrl = await getPlatformSetting("marketing_logo_url");
  return <MarketingNav logoUrl={logoUrl} />;
}
