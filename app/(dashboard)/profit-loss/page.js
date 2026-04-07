import { createClient } from "@/lib/supabase/server";
import ProfitLossClient from "./ProfitLossClient";

export const metadata = { title: "Profit & Loss" };

export default async function ProfitLossPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const shopId = profile.shop_id;

  const { data: categories } = await supabase
    .from("expense_categories")
    .select("id, name, color, icon")
    .eq("shop_id", shopId)
    .order("name");

  return <ProfitLossClient categories={categories ?? []} />;
}
