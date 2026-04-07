import { createClient } from "@/lib/supabase/server";
import BrandsClient from "./BrandsClient";

export const metadata = { title: "Brands" };

export default async function BrandsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();

  const { data: brands } = await supabase
    .from("brands")
    .select("id, name, slug, description, logo_url, website_url, created_at")
    .eq("shop_id", profile.shop_id)
    .order("name");

  return <BrandsClient brands={brands ?? []} />;
}
