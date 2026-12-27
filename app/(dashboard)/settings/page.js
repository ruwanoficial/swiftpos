import { createClient } from "@/lib/supabase/server";
import SettingsClient from "./SettingsClient";

export const metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("users")
    .select("shop_id")
    .eq("id", user.id)
    .single();
  const { data: shop } = await supabase
    .from("shops")
    .select("*")
    .eq("id", profile.shop_id)
    .single();
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("shop_id", profile.shop_id)
    .single();

  const tab = (await searchParams)?.tab;
  const { data: categories } = await supabase
    .from("categories")
    .select("id,name")
    .eq("shop_id", profile.shop_id)
    .eq("is_active", true)
    .order("name");
  return (
    <SettingsClient
      key={tab || "store"}
      categories={categories || []}
      initialTab={["storefront", "billing"].includes(tab) ? tab : "store"}
      shop={shop}
      subscription={subscription}
    />
  );
}
