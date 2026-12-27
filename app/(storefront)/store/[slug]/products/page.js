import {shopMetadata} from "@/components/storefront/newline/seo";

import { Search as UiSearch } from "lucide-react";
import { newlinePage } from "@/components/storefront/newline/server";
import { createClient } from "@/lib/supabase/server";
import StorefrontProductCard from "@/components/storefront/ProductCard";
import Link from "next/link";


export async function generateMetadata({params}){return shopMetadata(await params,"products")}

export default async function StorefrontProductsPage({ params, searchParams }) {
  const themed = await newlinePage(await params, "products");
  if (themed) return themed;
  const { slug } = await params;
  const sp = await searchParams;
  const supabase = await createClient();

  const { data: shop } = await supabase.from("shops").select("id, name").eq("slug", slug).single();

  const { data: categories } = await supabase
    .from("categories").select("id, name, slug, image_url")
    .eq("shop_id", shop.id).eq("is_active", true).eq("show_on_storefront", true)
    .order("sort_order");

  let query = supabase.from("products").select("*, product_images(url, is_primary)")
    .eq("shop_id", shop.id).eq("is_active", true).eq("show_on_storefront", true);

  if (sp?.category) query = query.eq("category_id", sp.category);
  if (sp?.q) query = query.ilike("name", `%${sp.q}%`);
  if (sp?.sort === "price_asc") query = query.order("selling_price", { ascending: true });
  else if (sp?.sort === "price_desc") query = query.order("selling_price", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  const { data: products } = await query;

  const activeCategory = categories?.find((c) => c.id === sp?.category);

  return (
    <div style={{ backgroundColor: "var(--sf-bg)", minHeight: "60vh" }}>
      {/* Page header */}
      <div className="py-10 px-4 sm:px-6" style={{ backgroundColor: "var(--sf-bg-soft)", borderBottom: "1px solid var(--sf-border)" }}>
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs mb-4" style={{ color: "var(--sf-text-muted)" }}>
            <Link href={`/store/${slug}`} className="hover:opacity-70 transition-opacity">Home</Link>
            <span>/</span>
            {activeCategory ? (
              <>
                <Link href={`/store/${slug}/products`} className="hover:opacity-70 transition-opacity">Products</Link>
                <span>/</span>
                <span style={{ color: "var(--sf-text)" }}>{activeCategory.name}</span>
              </>
            ) : (
              <span style={{ color: "var(--sf-text)" }}>All Products</span>
            )}
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end gap-4 justify-between">
            <div>
              <h1 className="text-3xl font-bold" style={{ color: "var(--sf-text)" }}>
                {activeCategory ? activeCategory.name : "All Products"}
              </h1>
              <p className="text-sm mt-1" style={{ color: "var(--sf-text-muted)" }}>
                {products?.length ?? 0} product{products?.length !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Search */}
            <form method="GET" className="flex items-center gap-2">
              {sp?.category && <input type="hidden" name="category" value={sp.category} />}
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                  style={{ color: "var(--sf-text-muted)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input name="q" defaultValue={sp?.q ?? ""} placeholder="Search products..."
                  className="pl-9 pr-4 py-2.5 rounded-xl text-sm w-64 focus:outline-none focus:ring-2 transition-shadow"
                  style={{
                    backgroundColor: "var(--sf-bg-card)",
                    border: "1px solid var(--sf-border)",
                    color: "var(--sf-text)",
                    "--tw-ring-color": "var(--sf-primary)",
                  }} />
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className="hidden lg:block w-56 shrink-0">
            <div className="sticky top-24 space-y-6">
              {/* Categories */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "var(--sf-primary)" }}>
                  Categories
                </h3>
                <div className="flex flex-col gap-1">
                  <SidebarLink
                    href={`/store/${slug}/products${sp?.sort ? `?sort=${sp.sort}` : ""}`}
                    active={!sp?.category}>
                    All Products
                  </SidebarLink>
                  {categories?.map((c) => (
                    <SidebarLink
                      key={c.id}
                      href={`/store/${slug}/products?category=${c.id}${sp?.sort ? `&sort=${sp.sort}` : ""}`}
                      active={sp?.category === c.id}>
                      {c.name}
                    </SidebarLink>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "var(--sf-primary)" }}>
                  Sort by
                </h3>
                <div className="flex flex-col gap-1">
                  {[
                    { value: "", label: "Newest first" },
                    { value: "price_asc", label: "Price: Low → High" },
                    { value: "price_desc", label: "Price: High → Low" },
                  ].map((opt) => (
                    <SidebarLink
                      key={opt.value}
                      href={`/store/${slug}/products?${sp?.category ? `category=${sp.category}&` : ""}sort=${opt.value}`}
                      active={(sp?.sort ?? "") === opt.value}>
                      {opt.label}
                    </SidebarLink>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Grid */}
          <div className="flex-1">
            {/* Mobile filters */}
            <div className="flex lg:hidden gap-2 mb-5 overflow-x-auto pb-1">
              <MobileFilter
                href={`/store/${slug}/products${sp?.sort ? `?sort=${sp.sort}` : ""}`}
                active={!sp?.category}>
                All
              </MobileFilter>
              {categories?.map((c) => (
                <MobileFilter
                  key={c.id}
                  href={`/store/${slug}/products?category=${c.id}${sp?.sort ? `&sort=${sp.sort}` : ""}`}
                  active={sp?.category === c.id}>
                  {c.name}
                </MobileFilter>
              ))}
            </div>

            {/* Mobile sort */}
            <div className="flex lg:hidden items-center gap-2 mb-5">
              <span className="text-xs font-semibold shrink-0" style={{ color: "var(--sf-text-muted)" }}>Sort:</span>
              <div className="flex gap-2 overflow-x-auto pb-0.5">
                {[
                  { value: "", label: "Newest" },
                  { value: "price_asc", label: "Price ↑" },
                  { value: "price_desc", label: "Price ↓" },
                ].map(opt => (
                  <MobileFilter
                    key={opt.value}
                    href={`/store/${slug}/products?${sp?.category ? `category=${sp.category}&` : ""}sort=${opt.value}`}
                    active={(sp?.sort ?? "") === opt.value}>
                    {opt.label}
                  </MobileFilter>
                ))}
              </div>
            </div>

            {!products?.length ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="text-6xl mb-4"><UiSearch aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
                <h2 className="text-xl font-bold mb-2" style={{ color: "var(--sf-text)" }}>No products found</h2>
                <p className="text-sm mb-6" style={{ color: "var(--sf-text-muted)" }}>
                  {sp?.q ? `No results for "${sp.q}"` : "This category has no products yet."}
                </p>
                <Link href={`/store/${slug}/products`}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}>
                  View all products
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map((p) => (
                  <StorefrontProductCard key={p.id} product={p} slug={slug} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SidebarLink({ href, active, children }) {
  return (
    <a href={href}
      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
      style={{
        backgroundColor: active ? "var(--sf-primary-light)" : "transparent",
        color: active ? "var(--sf-primary)" : "var(--sf-text-muted)",
        fontWeight: active ? 600 : 500,
      }}>
      {active && <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: "var(--sf-primary)" }} />}
      {children}
    </a>
  );
}

function MobileFilter({ href, active, children }) {
  return (
    <a href={href}
      className="px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all shrink-0"
      style={{
        backgroundColor: active ? "var(--sf-primary)" : "var(--sf-bg-card)",
        color: active ? "var(--sf-text-on-primary)" : "var(--sf-text-muted)",
        border: "1px solid var(--sf-border)",
      }}>
      {children}
    </a>
  );
}
