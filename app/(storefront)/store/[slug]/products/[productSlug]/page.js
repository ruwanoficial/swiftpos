import { newlinePage, storefrontShop } from "@/components/storefront/newline/server";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProductDetailClient from "./ProductDetailClient";

export async function generateMetadata({ params }) {
  const { slug, productSlug } = await params;
  const supabase = await createClient();
  const shop=await storefrontShop(slug)
  if(!shop)return {}
  const {data:product}=await supabase.from("products").select("name,description,product_images(url)").eq("shop_id",shop.id).eq("slug",productSlug).eq("show_on_storefront",true).eq("is_active",true).single()
  return {
    title: product?.name ?? "Product",
    description: product?.description,
    openGraph: product?.product_images?.[0]?.url ? { images: [product.product_images[0].url] } : undefined,
  };
}

export default async function ProductDetailPage({ params }) {
  const themed = await newlinePage(await params, "product");
  if (themed) return themed;
  const { slug, productSlug } = await params;
  const supabase = await createClient();

  const { data: shop } = await supabase.from("shops").select("id, name, whatsapp").eq("slug", slug).single();
  if (!shop) notFound();

  const { data: product } = await supabase
    .from("products")
    .select("*, product_images(url, alt_text, is_primary, sort_order), product_variants(*), categories(id, name, slug)")
    .eq("shop_id", shop.id)
    .eq("slug", productSlug)
    .eq("is_active", true)
    .single();

  if (!product) notFound();

  const images = [...(product.product_images ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const primaryImage = images.find((i) => i.is_primary) ?? images[0];

  // Fetch related products from same category (or latest if no category)
  let relatedProducts = [];
  if (product.categories?.id) {
    const { data: related } = await supabase
      .from("products")
      .select("id, name, slug, selling_price, compare_at_price, stock_quantity, track_stock, is_featured, product_images(url, is_primary)")
      .eq("shop_id", shop.id)
      .eq("category_id", product.categories.id)
      .eq("is_active", true)
      .neq("id", product.id)
      .gt("stock_quantity", 0)
      .limit(5);
    relatedProducts = related ?? [];
  }

  // If not enough related from category, fill with latest
  if (relatedProducts.length < 4) {
    const { data: fallback } = await supabase
      .from("products")
      .select("id, name, slug, selling_price, compare_at_price, stock_quantity, track_stock, is_featured, product_images(url, is_primary)")
      .eq("shop_id", shop.id)
      .eq("is_active", true)
      .neq("id", product.id)
      .gt("stock_quantity", 0)
      .order("created_at", { ascending: false })
      .limit(5);

    const existing = new Set(relatedProducts.map(p => p.id));
    const extra = (fallback ?? []).filter(p => !existing.has(p.id));
    relatedProducts = [...relatedProducts, ...extra].slice(0, 5);
  }

  return (
    <ProductDetailClient
      product={product}
      images={images}
      primaryImage={primaryImage}
      slug={slug}
      relatedProducts={relatedProducts}
    />
  );
}
