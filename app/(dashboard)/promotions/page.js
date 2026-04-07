import { createClient } from "@/lib/supabase/server";
import PromotionsClient from "./PromotionsClient";

export const metadata = { title: "Promotions" };

export default async function PromotionsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();

  const [{ data: promotions }, { data: categories }, { data: products }] = await Promise.all([
    supabase
      .from("promotions")
      .select("*")
      .eq("shop_id", profile.shop_id)
      .order("created_at", { ascending: false }),

    supabase
      .from("categories")
      .select("id, name")
      .eq("shop_id", profile.shop_id)
      .eq("is_active", true)
      .order("name"),

    supabase
      .from("products")
      .select("id, name")
      .eq("shop_id", profile.shop_id)
      .eq("is_active", true)
      .order("name")
      .limit(200),
  ]);

  return (
    <PromotionsClient
      promotions={promotions ?? []}
      categories={categories ?? []}
      products={products ?? []}
    />
  );
}
