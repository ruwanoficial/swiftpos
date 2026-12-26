import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import StorefrontAdminClient from "./StorefrontAdminClient";

export const metadata = { title: "Storefront" };

export default async function StorefrontAdminPage({searchParams}) {
  const supabase = await createClient();
  const admin = createAdminClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  if (!profile?.shop_id) return null;
  const shopId = profile.shop_id;
  const {data: categories} = await supabase.from('categories').select('id,name').eq('shop_id',shopId).eq('is_active',true).eq('show_on_storefront',true).order('name');

  const { data: shop } = await supabase
    .from("shops")
    .select("*")
    .eq("id", shopId)
    .single();

  // storefront_orders may not exist yet — graceful fallback
  let storefrontOrders = [];
  try {
    const { data } = await admin
      .from("storefront_orders")
      .select("*")
      .eq("shop_id", shopId)
      .order("created_at", { ascending: false })
      .limit(100);
    storefrontOrders = data ?? [];
  } catch {}

  // Recent POS orders for storefront activity
  const { data: recentOrders } = await supabase
    .from("orders")
    .select("id, order_number, total, status, completed_at, payment_method")
    .eq("shop_id", shopId)
    .order("completed_at", { ascending: false })
    .limit(20);

  // Product count for store display
  const { count: productCount } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("shop_id", shopId)
    .eq("is_active", true);

  const { data: enquiries } = await supabase.from("storefront_enquiries").select("*").eq("shop_id",shopId).order("created_at",{ascending:false}).limit(100);
  return (
    <StorefrontAdminClient
      initialTab={(await searchParams)?.tab==="design"?"design":"overview"}
      shop={shop}
      categories={categories??[]}
      enquiries={enquiries??[]}
      storefrontOrders={storefrontOrders}
      recentOrders={recentOrders ?? []}
      productCount={productCount ?? 0}
    />
  );
}
