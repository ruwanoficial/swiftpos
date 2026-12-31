import {havenSamples} from "./haven.mjs"
import {visibleCategories} from "@/lib/storeCategories.mjs"
import {torqueSamples} from "./torque.mjs";
import {somaSamples} from "./soma.mjs";
import {signalSamples} from "./signal.mjs";
import {careSamples,careRange} from "./carepoint.mjs"
import {atelierSamples} from "./atelierSamples.mjs";
import {designId,displaySettings} from "./designs.mjs"
import { baseUrl } from "./shopUrl";
import { currentBuyer } from "./buyer";
import { headers } from "next/headers";
import { cache } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revision } from "./actions";
import Store from "./Store";

function publicShop(shop){
  if(!shop?.theme_settings)return shop
  const {themeLibrary,editorVersion,...theme_settings}=shop.theme_settings
  return {...shop,theme_settings}
}
export const storefrontShop = cache(async (slug) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("shops")
    .select("*")
    .eq("slug", slug)
    .eq("storefront_enabled", true)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  if (data) return publicShop(data);
  // Anonymous visitors cannot read the shops table under the base RLS policy.
  // Limit the service-role fallback to enabled Newline shops and public columns.
  const fallback = await createAdminClient()
    .from("shops")
    .select(
      "id,slug,storefront_custom_domain,name,description,logo_url,phone,email,address_line1,city,whatsapp,currency,storefront_theme,storefront_enabled,theme_settings,storefront_tagline,storefront_announcement,storefront_banner_text,storefront_delivery_fee,storefront_min_order,storefront_show_prices,storefront_allow_orders,storefront_primary_color,storefront_accent_color,seo_title,seo_description,og_image_url,social_instagram,social_facebook,social_tiktok,social_youtube",
    )
    .eq("slug", slug)
    .eq("storefront_theme", "newline")
    .eq("storefront_enabled", true)
    .maybeSingle();
  if (fallback.error) throw fallback.error;
  return publicShop(fallback.data);
});
async function rows(query) {
  const result = [];
  query.order("id");
  for (let from = 0; ; from += 500) {
    const { data, error } = await query.range(from, from + 499);
    if (error) throw error;
    result.push(...data);
    if (data.length < 500) return result;
  }
}
const logos = [
  "Acer",
  "Amd",
  "Asus",
  "Coolermaster",
  "Corsair",
  "Dell",
  "Hp",
  "Intel",
  "Kingstontechnology",
  "Lenovo",
  "Msibusiness",
  "Nvidia",
  "Nzxt",
  "Razer",
  "Samsung",
];
function brandLogo(name) {
  const key = name.toLowerCase().replaceAll(" ", "");
  const file = logos.find(
    (l) =>
      l.toLowerCase() ===
      ({ msi: "msibusiness", kingston: "kingstontechnology" }[key] || key),
  );
  return file ? "/themes/newline/brands/" + file + ".svg" : null;
}
export async function newlinePage(params, page) {
  const shop = await storefrontShop(params.slug);
  if (shop?.storefront_theme !== "newline") return null;
  const ts=displaySettings(shop.theme_settings,true);
  const care=ts.template==="carepoint";
  if(care&&page==="deals"&&(ts.carepoint.offers===false||shop.storefront_show_prices===false))notFound();
  if(care&&["account","checkout","delivery","repairs","business","cart"].includes(page))notFound();
  const fresh=ts.template==="freshmart";
  if(fresh&&(["checkout","delivery","repairs","business"].includes(page)||(page==="account"&&!ts.freshmart.pickup)))notFound();
  ts.social = Object.fromEntries(
    ["facebook", "instagram", "youtube", "tiktok"].map((k) => [
      k,
      socialUrl(k, shop["social_" + k] || ts.social?.[k]),
    ]),
  );

  if (["contact", "about"].includes(page) && ts[page]?.enabled === false)
    notFound();
  if (ts.newline?.[page] === false) notFound();
  const version = await revision(shop.id);
  const db = createAdminClient();

  const inventory=await publicCatalog(shop)
 const {prices,expiredTrial,subscription}=inventory
  if(page==="contact"){
    const query=db.from("locations").select("name,address,phone").eq("shop_id",shop.id).eq("is_active",true).eq("show_on_contact",true).order("name")
    if(!subscription.data || subscription.data.plan==="trial")query.eq("is_default",true)
    const {data}=await query
    ts.locations=data??[]
  }
 const samples={haven:havenSamples,torque:torqueSamples,soma:somaSamples,signal:signalSamples,carepoint:careSamples,atelier:atelierSamples}
 const demo=inventory.empty&&Object.hasOwn(samples,ts.template)&&ts[ts.template]?.samples!==false&&["home","products","product","category","deals","brands"].includes(page)?samples[ts.template]({ts,prices}):null
 const list=demo?.products??inventory.list,cats=demo?.categories??inventory.cats,brands=demo?.brands??inventory.brands
  const current =
    page === "product"
      ? list.find((p) => p.slug === params.productSlug)
      : page === "category"
        ? cats.find((c) => c.slug === params.categorySlug)
        : null;
  if (["category", "product"].includes(page) && !current) notFound();
  const user = ["account", "checkout"].includes(page)
    ? await currentBuyer(shop.id)
    : null;
  if (!user && ts.newline) {
    ts.newline = { ...ts.newline };
    for (const k of ["bankName", "accountName", "accountNumber", "branch"])
      delete ts.newline[k];
  }
  const history =
    !fresh && user && page === "account"
      ? (
          await db
            .from("storefront_orders")
            .select(
              "order_number,created_at,customer_name,customer_phone,customer_address,slip_received_at,status,items,subtotal,total,payment_status,tracking_number",
            )
            .eq("shop_id", shop.id)
            .eq("buyer_id", user.id)
            .order("created_at", { ascending: false })
            .limit(30)
        ).data
      : [];
  const contact = ts.contact || {};
  const data = {
    customDomain: (await headers()).get("x-storefront-route") === shop.slug,
    version,
    checkoutKey: page === "checkout" ? crypto.randomUUID() : undefined,
    id: shop.id,
    slug: shop.slug,
    name: shop.name,
    logo: shop.logo_url,
    ts,
    description: shop.description,
    tagline: shop.storefront_tagline,
    announcement: shop.storefront_announcement || (care||fresh||ts.template==="haven"||ts.template==="torque"||ts.template==="soma"||ts.template==="signal"||ts.template==="atelier"?"":shop.storefront_banner_text),
    color: shop.storefront_primary_color,
    accent: shop.storefront_accent_color,
    phone: contact.phone || shop.phone || shop.whatsapp,
    email: contact.email || shop.email,
    address:
      contact.address ||
      [shop.address_line1, shop.city].filter(Boolean).join(", "),
    whatsapp: shop.whatsapp,
    buyer: user?.email ?? null,
    history,
    pickupEnabled:fresh&&!!ts.freshmart.pickup&&prices&&!expiredTrial&&!subscription.error,
    fee: 0,
    min: Number(shop.storefront_min_order || 0),
    currency: shop.currency || "LKR",
    prices,
    orders:
      !care && !fresh && !subscription.error &&
      !expiredTrial &&
      prices &&
      !!shop.storefront_allow_orders,
  };
  return (
    <>
      {!demo&&<ShopSchema shop={shop} data={data} page={page} item={current} />}
      <Store
        shop={demo?{...data,sample:true,orders:false}:data}
        page={page}
        currentId={current?.id}
        products={list}
        categories={cats}
        brands={brands.map((b) => ({
          ...b,
          logo_url: b.logo_url || brandLogo(b.name),
        }))}
      />
    </>
  );
}

function socialUrl(network, input) {
  const value = input?.trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  const handle = value.replace(/^@/, "");
  if (!/^[a-z0-9._-]+$/i.test(handle)) return "";
  return (
    "https://www." +
    network +
    ".com/" +
    (["tiktok", "youtube"].includes(network) ? "@" : "") +
    handle
  );
}

export const publicCatalog = cache(async (shop) => {
  const db = createAdminClient();
  const prices = shop.storefront_show_prices !== false;
  const [rawCats, products, brands, subscription] = await Promise.all([
    rows(
      db
        .from("categories")
        .select("id,name,slug,image_url,description")
        .eq("shop_id", shop.id)
        .eq("is_active", true)
        .eq("show_on_storefront", true)
        .order("sort_order"),
    ),
    rows(
      db
        .from("products")
        .select(
          "id,name,slug,category_id,brand_id,description,sku,stock_quantity,track_stock,is_featured,selling_price,compare_at_price,warranty_info,warranty_months,product_images(url,shop_id,is_primary,sort_order),product_variants(id,shop_id,name,selling_price,compare_at_price,stock_quantity,is_active)",
        )
        .eq("shop_id", shop.id)
        .eq("is_active", true)
        .eq("show_on_storefront", true)
        .order("created_at", { ascending: false }),
    ),
    rows(
      db
        .from("brands")
        .select("id,name,logo_url")
        .eq("shop_id", shop.id)
        .order("name"),
    ),
    db
      .from("subscriptions")
      .select("plan,trial_ends_at")
      .eq("shop_id", shop.id)
      .maybeSingle(),
  ]);
  const expiredTrial =
    subscription.data?.plan === "trial" &&
    Date.parse(subscription.data.trial_ends_at) <= Date.now();
  const cats=visibleCategories(rawCats,products,shop.theme_settings?.categorySetup?.[designId(shop.theme_settings)])
  const ids = new Set(cats.map((c) => c.id));
  const list = products
    .filter((p) => !p.category_id || ids.has(p.category_id))
    .map((p) => {
      const option = (v) => ({
        id: v.id,
        name: v.name,
        price: prices ? Number(v.selling_price) : null,
        old: prices ? Number(v.compare_at_price) : null,
        max: p.track_stock
          ? Math.min(999, Math.max(0, v.stock_quantity || 0))
          : 999,
      });
      const variants = p.product_variants
        .filter((v) => v.shop_id === shop.id && v.is_active)
        .map(option);
      return {
        ...option(p),tracked:!!p.track_stock,
        slug: p.slug,
        category: p.category_id,
        brand: p.brand_id,
        sku: p.sku,
        description: p.description,
        featured: p.is_featured,
        warranty:
          p.warranty_info ||
          (p.warranty_months ? p.warranty_months + " month warranty" : ""),
        variants,
        images: p.product_images
          .filter((i) => i.shop_id === shop.id)
          .sort(
            (a, b) =>
              Number(b.is_primary) - Number(a.is_primary) ||
              a.sort_order - b.sort_order,
          )
          .map((i) => i.url),
      };
    });
  // Hidden inventory still belongs to an established shop.
 const empty=(["haven","torque","soma","signal","atelier","carepoint"].includes(shop.theme_settings?.template)||shop.checkSamples===true)&&!products.length && (await db.from("products").select("id",{head:true,count:"exact"}).eq("shop_id",shop.id)).count===0
  if(shop.theme_settings?.template==="carepoint"){const range=careRange(shop.theme_settings.carepoint,cats,list,brands);return {prices,cats:range.categories,list:range.products,brands:range.brands,expiredTrial,subscription,empty}}
  return { prices, cats, list, brands, expiredTrial, subscription, empty };
});

function ShopSchema({ shop, data, page, item }) {
  if (!["home", "product"].includes(page)) return null;
  const base = baseUrl(shop);
  const seller = {
    "@type": "OnlineStore",
    "@id": base + "#store",
    name: shop.name,
    url: base,
    logo: data.logo || undefined,
    telephone: data.phone || undefined,
    email: data.email || undefined,
  };
  let entity = seller;
  if (page === "product") {
    const url = base + "/products/" + encodeURIComponent(item.slug);
    const variants = item.variants.length ? item.variants : [item];
    const offers = data.orders
      ? variants
          .filter((v) => Number.isFinite(v.price))
          .map((v) => ({
            "@type": "Offer",
            url,
            priceCurrency: data.currency,
            price: v.price,
            availability:
              "https://schema.org/" + (v.max > 0 ? "InStock" : "OutOfStock"),
            seller,
          }))
      : undefined;
    entity = {
      "@type": "Product",
      name: item.name,
      url,
      image: item.images,
      sku: item.sku || undefined,
      description: item.description || undefined,
      offers,
    };
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...entity,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
