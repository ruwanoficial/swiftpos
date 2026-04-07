import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import InstallmentsClient from "./InstallmentsClient";

export const metadata = { title: "Installment Plans" };

export default async function InstallmentsPage() {
  const supabase = await createClient();
  const admin = createAdminClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const shopId = profile.shop_id;

  const [{ data: plans }, { data: customers }] = await Promise.all([
    admin
      .from("installment_plans")
      .select("*, customers(id, name, phone), installment_payments(id, installment_number, due_date, paid_date, amount, status, payment_method)")
      .eq("shop_id", shopId)
      .order("created_at", { ascending: false })
      .limit(200),

    supabase
      .from("customers")
      .select("id, name, phone")
      .eq("shop_id", shopId)
      .order("name"),
  ]);

  return (
    <InstallmentsClient
      plans={plans ?? []}
      customers={customers ?? []}
    />
  );
}
