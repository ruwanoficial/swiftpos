import { PLATFORM_URL } from "@/lib/utils/domains.mjs";
export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/hardware", "/about", "/contact"],
        disallow: ["/dashboard", "/pos", "/settings", "/api/"],
      },
    ],
    sitemap: PLATFORM_URL + "/sitemap.xml",
  };
}
