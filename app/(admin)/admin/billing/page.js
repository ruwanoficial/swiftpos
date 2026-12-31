import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import BillingDesk from "./BillingDesk";
export const metadata = { title: "Billing · Ceylonra" };
export default async function AdminBillingPage({ searchParams }) {
  const {
    data: { user },
  } = await (await createClient()).auth.getUser();
  if (!user?.email || user.email !== process.env.SUPER_ADMIN_EMAIL?.trim())
    redirect("/dashboard");
  const admin = createAdminClient();
  const [subs, pending] = await Promise.all([
    admin
      .from("subscriptions")
      .select(
        "id,status,plan,monthly_price,trial_ends_at,current_period_end,shops(id,name,slug)",
      )
      .order("created_at", { ascending: false }),
    admin
      .from("billing_transfers")
      .select("id", { head: true, count: "exact" })
      .eq("status", "pending"),
  ]);
  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-8">
      <h1>Billing</h1>
      <p className="ops-caption">
        Manage shop subscriptions, verify payments and update payout
        information.
      </p>
      <BillingDesk
        rows={subs.data || []}
        failed={!!subs.error}
        pending={pending.count}
        now={Date.now()}
        initialPending={(await searchParams).view === "pending"}
      />
    </div>
  );
}
