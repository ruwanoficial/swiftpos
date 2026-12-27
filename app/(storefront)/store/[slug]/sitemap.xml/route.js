import {
  storefrontShop,
  publicCatalog,
} from "@/components/storefront/newline/server";
import { baseUrl, pages, visible } from "@/components/storefront/newline/seo";
export async function GET(request, { params }) {
  const shop = await storefrontShop((await params).slug);
  if (!shop) return new Response(null, { status: 404 });
  const { cats, list } = await publicCatalog(shop);
  const paths = [
    "",
    ...Object.keys(pages)
      .filter((k) => pages[k][1] && visible(shop, k))
      .map((k) => "/" + k),
    ...cats
      .filter((c) => c.slug)
      .map((c) => "/category/" + encodeURIComponent(c.slug)),
    ...list
      .filter((p) => p.slug)
      .map((p) => "/products/" + encodeURIComponent(p.slug)),
  ];
  const base = baseUrl(shop);
  const entries = paths
    .map((path) => "<url><loc>" + base + path + "</loc></url>")
    .join("");
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      entries +
      "</urlset>",
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
