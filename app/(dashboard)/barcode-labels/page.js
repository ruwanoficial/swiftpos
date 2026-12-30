import { createClient } from "@/lib/supabase/server";
import BarcodeLabelsClient from "./BarcodeLabelsClient";

export const metadata = { title: "Barcode Labels" };

export default async function BarcodeLabelsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id, shop:shops(name)").eq("id", user.id).single();

  const { data: products } = await supabase
    .from("products")
    .select("id, name, sku, barcode, selling_price, unit, categories(name)")
    .eq("shop_id", profile.shop_id)
    .eq("is_active", true)
    .order("name");

  return <BarcodeLabelsClient products={products ?? []} shopName={profile.shop?.name ?? "Ceylonra"} />;
}
