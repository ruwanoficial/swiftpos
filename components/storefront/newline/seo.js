import { storefrontShop, publicCatalog } from "./server";
import { baseUrl } from "./shopUrl";
export { baseUrl };
export const pages = {
  products: ["All products", "Browse the full product range"],
  about: ["About us", "Meet the team and learn about shopping"],
  contact: ["Contact us", "Find opening hours, directions and contact details"],
  delivery: [
    "Delivery information",
    "Learn how to order, pay by bank transfer and arrange courier delivery",
  ],
  repairs: ["Repairs", "Request help with computer diagnostics and repairs"],
  business: [
    "Business sales",
    "Request a quote for office computers and equipment",
  ],
  deals: ["Deals", "Explore current offers"],
  brands: ["Brands", "Browse brands"],
  faq: ["Frequently asked questions", "Get answers about orders and delivery"],
  returns: ["Returns and warranty", "Check return and warranty information"],
  privacy: ["Privacy policy", "Learn how customer information is handled"],
  terms: ["Terms of service", "Read the terms for purchasing"],
  cart: ["Shopping cart"],
  account: ["My account"],
  wishlist: ["Wishlist"],
  checkout: ["Checkout"],
};
export function visible(shop, k) {
  if(shop.theme_settings?.template==="carepoint")return (k!=="deals"||shop.theme_settings.carepoint?.offers!==false&&shop.storefront_show_prices!==false)&&!["account","repairs","business","delivery","checkout","cart"].includes(k)&&shop.theme_settings?.[k]?.enabled!==false;
  if(shop.theme_settings?.template==="freshmart")return !["repairs","business","delivery","checkout","cart"].includes(k)&&shop.theme_settings?.[k]?.enabled!==false;
  if(["haven","signal","soma","torque"].includes(shop.theme_settings?.template))return !["repairs","business"].includes(k)&&shop.theme_settings?.[k]?.enabled!==false;
  if(shop.theme_settings?.template==="atelier")return !["repairs","business","brands"].includes(k)&&shop.theme_settings?.[k]?.enabled!==false;
  return (
    shop.theme_settings?.newline?.[k] !== false &&
    (!["about", "contact"].includes(k) ||
      shop.theme_settings?.[k]?.enabled !== false)
  );
}
const clean = (t) =>
  String(t || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
export async function shopMetadata(params, kind) {
  const shop = await storefrontShop(params.slug);
  if (!shop) return { robots: { index: false } };
  const key = kind === "section" ? params.section : kind;
  const home = key === "home";
  const privatePage = ["account", "cart", "checkout", "wishlist"].includes(key);
  let path = home ? "" : "/" + key;
  let [label, summary] = Object.hasOwn(pages, key) ? pages[key] : [];
  if(shop.theme_settings?.template==="freshmart"){
  const info={faq:["Common questions","Plan your supermarket visit"],returns:["In-store returns","Learn about in-store returns"],wishlist:["Shopping list"],account:["Store pickup"]}
  if(Object.hasOwn(info,key))[label,summary]=info[key]
  }
  if(shop.theme_settings?.template==="soma"&&key==="returns")[label,summary]=["Returns","Check packaging and return instructions"];
  if(shop.theme_settings?.template==="carepoint"){const labels={products:["Pharmacy catalogue","Browse personal care products"],returns:["Returns","Read the in-store returns policy"],faq:["FAQs","Plan your pharmacy visit"],wishlist:["My list"]};if(Object.hasOwn(labels,key))[label,summary]=labels[key]}
  let description = summary ? summary + " at " + shop.name + "." : "";
  let image = shop.og_image_url || shop.logo_url;
  if (key === "category" || key === "product") {
    const { list, cats } = await publicCatalog(shop);
    const product = key === "product";
    const item = product
      ? list.find((p) => p.slug === params.productSlug)
      : cats.find((c) => c.slug === params.categorySlug);
    if (!item) return { robots: { index: false } };
    label = item.name;
    path =
      (product ? "/products/" : "/category/") + encodeURIComponent(item.slug);
    description =
      clean(item.description) || "Explore " + label + " at " + shop.name + ".";
    image = item.images?.[0] || item.image_url || image;
  }
  if (key === "about")
    description = clean(shop.theme_settings?.about?.body) || description;
  if (key === "contact")
    description = [
      description,
      shop.theme_settings?.contact?.address || shop.address_line1,
      shop.city,
    ]
      .filter(Boolean)
      .join(" ");
  const url = baseUrl(shop) + path;
  const title = home
    ? clean(shop.seo_title) || shop.name
    : (label || "Shop") + " — " + shop.name;
  if (privatePage)
    return {
      title: { absolute: title },
      description: title,
      robots: { index: false, follow: false },
    };
  description = (
    clean(description) ||
    clean(shop.seo_description) ||
    clean(shop.storefront_tagline) ||
    clean(shop.description) ||
    "Shop at " + shop.name
  ).slice(0, 300);
  const images = /^https?:\/\//i.test(image) ? [image] : [];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: shop.name,
      title,
      description,
      url,
      images,
    },
    twitter: {
      card: images.length ? "summary_large_image" : "summary",
      title,
      description,
      images,
    },
  };
}
