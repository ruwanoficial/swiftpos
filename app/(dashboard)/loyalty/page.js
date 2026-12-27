import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import LoyaltyClient from "./LoyaltyClient";

export const metadata = { title: "Loyalty Program" };

export default async function LoyaltyPage() {
  const supabase = await createClient();
  const admin = createAdminClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();

  const [{ data: program }, { data: topCustomers }, { data: recentTxns }] = await Promise.all([
    supabase
      .from("loyalty_programs")
      .select("*")
      .eq("shop_id", profile.shop_id)
      .maybeSingle(),

    admin
      .from("customers")
      .select("id, full_name:name, phone, points_balance, lifetime_points, loyalty_tier")
      .eq("shop_id", profile.shop_id)
      .gt("lifetime_points", 0)
      .order("lifetime_points", { ascending: false })
      .limit(20),

    admin
      .from("points_transactions")
      .select("id, type, points, balance_after, notes, created_at, customers(full_name:name)")
      .eq("shop_id", profile.shop_id)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <LoyaltyClient
      program={program}
      topCustomers={topCustomers ?? []}
      recentTxns={recentTxns ?? []}
    />
  );
}
