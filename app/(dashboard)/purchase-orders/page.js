import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import PurchaseOrdersClient from "./PurchaseOrdersClient";

export const metadata = { title: "Purchase Orders" };

export default async function PurchaseOrdersPage() {
  const supabase = await createClient();
  const admin = createAdminClient();

  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();

  const [{ data: orders }, { data: suppliers }, { data: products }] = await Promise.all([
    admin
      .from("purchase_orders")
      .select("id, po_number, status, order_date, expected_date, received_date, total, notes, suppliers(id, name), purchase_order_items(id, product_name, sku, quantity_ordered, quantity_received, unit_cost, total_cost)")
      .eq("shop_id", profile.shop_id)
      .order("created_at", { ascending: false })
      .limit(100),

    supabase
      .from("suppliers")
      .select("id, name, contact_person, phone, email")
      .eq("shop_id", profile.shop_id)
      .order("name"),

    supabase
      .from("products")
      .select("id, name, sku, cost_price, unit, stock_quantity")
      .eq("shop_id", profile.shop_id)
      .eq("is_active", true)
      .order("name"),
  ]);

  return (
    <PurchaseOrdersClient
      orders={orders ?? []}
      suppliers={suppliers ?? []}
      products={products ?? []}
      shopId={profile.shop_id}
    />
  );
}
