export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/hardware", "/about", "/contact"],
        disallow: ["/dashboard", "/pos", "/settings", "/api/"],
      },
    ],
    sitemap: "https://ceylonra.eu.cc/sitemap.xml",
  };
}
