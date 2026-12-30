import { MARKETING_ORIGIN } from "@/lib/utils/domains.mjs";
export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/hardware", "/about", "/contact"],
        disallow: ["/dashboard", "/pos", "/settings", "/api/"],
      },
    ],
    sitemap: MARKETING_ORIGIN + "/sitemap.xml",
  };
}
