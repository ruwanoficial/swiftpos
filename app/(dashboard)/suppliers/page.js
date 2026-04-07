import { createClient } from "@/lib/supabase/server";
import SuppliersClient from "./SuppliersClient";

export const metadata = { title: "Suppliers" };

export default async function SuppliersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("users").select("shop_id").eq("id", user.id).single();

  const { data: suppliers } = await supabase
    .from("suppliers")
    .select("*")
    .eq("shop_id", profile.shop_id)
    .order("name");

  return <SuppliersClient suppliers={suppliers ?? []} shopId={profile.shop_id} />;
}
