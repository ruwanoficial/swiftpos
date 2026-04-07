import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import CouponsClient from "./CouponsClient";

export const metadata = { title: "Coupon Codes" };

export default async function CouponsPage() {
  const supabase = await createClient();
  const admin = createAdminClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();

  const { data: coupons } = await admin
    .from("coupon_codes")
    .select("*, coupon_uses(id)")
    .eq("shop_id", profile.shop_id)
    .order("created_at", { ascending: false });

  return <CouponsClient coupons={coupons ?? []} />;
}
