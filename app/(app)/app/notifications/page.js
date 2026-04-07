import { createClient } from "@/lib/supabase/server";
import MobileNotificationsClient from "./MobileNotificationsClient";

export const metadata = { title: "Alerts" };

export default async function MobileNotificationsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("users")
    .select("shop_id")
    .eq("id", user.id)
    .single();

  const shopId = profile.shop_id;

  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("shop_id", shopId)
    .order("created_at", { ascending: false })
    .limit(50);

  // Mark all as read on visit
  await supabase
    .from("notifications")
    .update({ read: true })
    .eq("shop_id", shopId)
    .eq("read", false);

  return <MobileNotificationsClient notifications={notifications ?? []} />;
}
