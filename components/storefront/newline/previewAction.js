"use server";
import { createClient } from "@/lib/supabase/server";
import { publicCatalog } from "./server";
export async function loadPreview() {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return null;
  const { data: profile } = await db
    .from("users")
    .select("shop_id")
    .eq("id", user.id)
    .eq("is_active", true)
    .single();
  if (!profile?.shop_id) return null;
  const { cats, list, brands } = await publicCatalog({
    id: profile.shop_id,
    storefront_show_prices: true,
  });
  return { categories: cats, products: list.slice(0, 80), brands };
}
