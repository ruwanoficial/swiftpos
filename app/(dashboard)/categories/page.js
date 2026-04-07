import { createClient } from "@/lib/supabase/server";
import CategoriesClient from "./CategoriesClient";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("users")
    .select("shop_id")
    .eq("id", user.id)
    .single();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("shop_id", profile.shop_id)
    .order("sort_order", { ascending: true });

  return <CategoriesClient initialCategories={categories ?? []} shopId={profile.shop_id} />;
}
