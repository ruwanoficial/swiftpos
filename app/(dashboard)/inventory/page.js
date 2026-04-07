import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import InventoryClient from "./InventoryClient";

export const metadata = { title: "Inventory" };

export default async function InventoryPage() {
  const supabase = await createClient();
  const admin = createAdminClient();

  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("users").select("shop_id").eq("id", user.id).single();

  const [{ data: inventory }, { data: logs }, { data: allProducts }] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, sku, barcode, stock_quantity, low_stock_threshold, cost_price, selling_price, unit, category_id, categories(name)")
      .eq("shop_id", profile.shop_id)
      .eq("track_stock", true)
      .order("stock_quantity", { ascending: true }),

    admin
      .from("inventory_logs")
      .select("id, product_id, variant_id, movement_type, quantity, quantity_before, quantity_after, notes, reference_type, created_at, products(name), users(full_name)")
      .eq("shop_id", profile.shop_id)
      .order("created_at", { ascending: false })
      .limit(200),

    supabase
      .from("products")
      .select("id, name, sku, track_stock")
      .eq("shop_id", profile.shop_id)
      .eq("is_active", true)
      .eq("track_stock", true)
      .order("name"),
  ]);

  return (
    <InventoryClient
      inventory={inventory ?? []}
      logs={logs ?? []}
      products={allProducts ?? []}
    />
  );
}
