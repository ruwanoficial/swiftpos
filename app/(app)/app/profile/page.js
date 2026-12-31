import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import MobileProfileClient from "./MobileProfileClient";

export const metadata = { title: "Profile" };

export default async function MobileProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("users")
    .select("shop_id, full_name, role, shops(name, logo_url, slug, storefront_primary_color)")
    .eq("id", user.id)
    .single();

  return (
    <MobileProfileClient
      user={{ email: user.email, ...profile }}
      shop={profile?.shops}
    />
  );
}
