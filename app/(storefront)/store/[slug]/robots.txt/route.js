import { storefrontShop } from "@/components/storefront/newline/server";
import { baseUrl } from "@/components/storefront/newline/seo";
export async function GET(request, { params }) {
  const shop = await storefrontShop((await params).slug);
  if (!shop) return new Response(null, { status: 404 });
  return new Response(
    "User-agent: *\nAllow: /\nSitemap: " + baseUrl(shop) + "/sitemap.xml\n",
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
