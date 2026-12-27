import { createClient } from "@/lib/supabase/server";
import SettingsClient from "./SettingsClient";

export const metadata = { title: "Settings" };

export default async function SettingsPage({searchParams}) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const { data: shop } = await supabase.from("shops").select("*").eq("id", profile.shop_id).single();
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("shop_id", profile.shop_id)
    .single();

  return <SettingsClient initialTab={(await searchParams)?.tab==="billing"?"billing":"store"} shop={shop} subscription={subscription} />;
}
