import { getPlatformSetting } from "@/lib/platform";
import MarketingFooter from "./MarketingFooter";

export default async function MarketingFooterServer() {
  const logoUrl = await getPlatformSetting("marketing_logo_url");
  return <MarketingFooter logoUrl={logoUrl} />;
}
