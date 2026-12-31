import {getBranch,localProducts} from "@/lib/branches";
import { createClient } from "@/lib/supabase/server";

import InventoryClient from "./InventoryClient";

export const metadata = { title: "Inventory" };

export default async function InventoryPage() {
  const supabase = await createClient();
  const branch=await getBranch();


  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("users").select("shop_id").eq("id", user.id).single();

  const [{ data: inventory }, { data: logs }, { data: allProducts }] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, sku, barcode, stock_quantity, low_stock_threshold, cost_price, selling_price, unit, category_id, categories(name), product_variants(id,shop_id,is_active,name,sku,barcode,stock_quantity,selling_price,cost_price,low_stock_threshold)")
      .eq("shop_id", profile.shop_id)
      .eq("track_stock", true)
      .order("stock_quantity", { ascending: true }),

    supabase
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

  const rows=localProducts(inventory??[],branch).flatMap(({product_variants,...p})=>{
    const variants=product_variants?.filter(v=>v.is_active&&v.shop_id===profile.shop_id)
    return variants?.length?variants.map(v=>({...p,...v,productId:p.id,variantId:v.id,name:p.name+" · "+v.name})):[p]
  }).sort((a,b)=>a.stock_quantity-b.stock_quantity)
  return (
    <InventoryClient
      locationId={branch?.active} inventory={rows}
      logs={logs ?? []}
      products={rows.filter(p=>allProducts?.some(a=>a.id===(p.productId??p.id)))}
    />
  );
}
