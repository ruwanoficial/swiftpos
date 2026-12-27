
import { Mailbox as UiMailbox } from "lucide-react";
import { newlinePage, storefrontShop } from "@/components/storefront/newline/server";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StorefrontProductCard from "@/components/storefront/ProductCard";
import Link from "next/link";

export async function generateMetadata({ params }) {
  const { slug, categorySlug } = await params;
  const supabase = await createClient();
  const shop=await storefrontShop(slug);
  if(!shop)return {};
  const { data: category } = await supabase.from("categories").select("name, description").eq("shop_id",shop.id).eq("slug", categorySlug).eq("show_on_storefront",true).eq("is_active",true).single();
  return { title: category?.name ?? "Category" };
}

export default async function CategoryPage({ params }) {
  const themed = await newlinePage(await params, "category");
  if (themed) return themed;
  const { slug, categorySlug } = await params;
  const supabase = await createClient();

  const { data: shop } = await supabase.from("shops").select("id").eq("slug", slug).single();
  if (!shop) notFound();

  const { data: category } = await supabase
    .from("categories").select("*").eq("shop_id", shop.id).eq("slug", categorySlug).single();
  if (!category) notFound();

  const { data: products } = await supabase
    .from("products").select("*, product_images(url, is_primary)")
    .eq("shop_id", shop.id).eq("category_id", category.id)
    .eq("is_active", true).eq("show_on_storefront", true)
    .order("sort_order");

  return (
    <div style={{ backgroundColor: "var(--sf-bg)", minHeight: "60vh" }}>
      {/* Category header */}
      <div className="py-10 px-4 sm:px-6" style={{ backgroundColor: "var(--sf-bg-soft)", borderBottom: "1px solid var(--sf-border)" }}>
        <div className="max-w-7xl mx-auto">
          <nav className="flex items-center gap-2 text-xs mb-4" style={{ color: "var(--sf-text-muted)" }}>
            <Link href={`/store/${slug}`} className="hover:opacity-70 transition-opacity">Home</Link>
            <span>/</span>
            <Link href={`/store/${slug}/products`} className="hover:opacity-70 transition-opacity">Products</Link>
            <span>/</span>
            <span style={{ color: "var(--sf-text)" }}>{category.name}</span>
          </nav>

          <div className="flex items-start gap-4">
            {category.image_url && (
              <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0"
                style={{ backgroundColor: "var(--sf-primary-light)" }}>
                <img src={category.image_url} alt={category.name} className="w-full h-full object-cover" />
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold" style={{ color: "var(--sf-text)" }}>{category.name}</h1>
              {category.description && (
                <p className="text-sm mt-1.5 max-w-lg" style={{ color: "var(--sf-text-muted)" }}>{category.description}</p>
              )}
              <p className="text-xs mt-2" style={{ color: "var(--sf-text-muted)" }}>
                {products?.length ?? 0} product{products?.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {!products?.length ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="text-6xl mb-4"><UiMailbox aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
            <h2 className="text-xl font-bold mb-2" style={{ color: "var(--sf-text)" }}>No products yet</h2>
            <p className="text-sm mb-6" style={{ color: "var(--sf-text-muted)" }}>This category doesn't have any products yet.</p>
            <Link href={`/store/${slug}/products`}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90"
              style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}>
              View all products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {products.map((p) => <StorefrontProductCard key={p.id} product={p} slug={slug} />)}
          </div>
        )}
      </div>
    </div>
  );
}
