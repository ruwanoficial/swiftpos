import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import CustomersClient from "./CustomersClient";

export const metadata = { title: "Customers" };

export default async function CustomersPage() {
  const supabase = await createClient();
  const admin = createAdminClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const shopId = profile.shop_id;

  const [{ data: customers }, { data: loyaltyProgram }] = await Promise.all([
    supabase
      .from("customers")
      .select("id, name, email, phone, address:address_line1, points_balance, lifetime_points, loyalty_tier, total_orders, total_spent, created_at")
      .eq("shop_id", shopId)
      .order("total_spent", { ascending: false, nullsFirst: false }),

    supabase
      .from("loyalty_programs")
      .select("*")
      .eq("shop_id", shopId)
      .maybeSingle(),
  ]);

  return (
    <CustomersClient
      customers={customers ?? []}
      shopId={shopId}
      loyaltyProgram={loyaltyProgram}
    />
  );
}
