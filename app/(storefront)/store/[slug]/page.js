import {shopMetadata} from "@/components/storefront/newline/seo";
import { newlinePage } from "@/components/storefront/newline/server";
import { createClient } from "@/lib/supabase/server";
import BreezeHome  from "@/components/storefront/themes/BreezeHome";
import LuxeHome    from "@/components/storefront/themes/LuxeHome";
import FreshHome   from "@/components/storefront/themes/FreshHome";
import BoldHome    from "@/components/storefront/themes/BoldHome";
import BistroHome  from "@/components/storefront/themes/BistroHome";

export async function generateMetadata({params}){return shopMetadata(await params,"home")}

export default async function StorefrontHomePage({ params }) {
  const themed = await newlinePage(await params, "home");
  if (themed) return themed;
  const { slug } = await params;
  const supabase = await createClient();

  const { data: shop } = await supabase.from("shops").select("*").eq("slug", slug).single();

  const [{ data: featured }, { data: categories }, { data: latest }] = await Promise.all([
    supabase.from("products")
      .select("id, name, slug, selling_price, compare_at_price, description, image_url, stock_quantity, track_stock, is_featured, product_images(url, is_primary)")
      .eq("shop_id", shop.id).eq("is_featured", true).eq("is_active", true)
      .gt("stock_quantity", 0).limit(6),
    supabase.from("categories")
      .select("id, name, slug, image_url, description")
      .eq("shop_id", shop.id).eq("is_active", true).eq("show_on_storefront", true)
      .order("sort_order").limit(8),
    supabase.from("products")
      .select("id, name, slug, selling_price, compare_at_price, description, image_url, stock_quantity, track_stock, is_featured, product_images(url, is_primary)")
      .eq("shop_id", shop.id).eq("is_active", true)
      .gt("stock_quantity", 0)
      .order("created_at", { ascending: false }).limit(8),
  ]);

  const ts    = shop?.theme_settings ?? {};
  const theme = shop?.storefront_theme ?? "breeze";
  const props = { shop, slug, featured: featured ?? [], categories: categories ?? [], latest: latest ?? [], ts };

  if (theme === "luxe")   return <LuxeHome   {...props} />;
  if (theme === "fresh")  return <FreshHome  {...props} />;
  if (theme === "bold")   return <BoldHome   {...props} />;
  if (theme === "bistro") return <BistroHome {...props} />;
  return <BreezeHome {...props} />;
}
