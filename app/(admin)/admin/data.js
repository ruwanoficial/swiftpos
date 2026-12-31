import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import { readPages } from "@/lib/utils/sales.mjs";
import { shopRecord } from "@/lib/adminDirectory.mjs";
export async function adminDb() {
  const {
    data: { user },
  } = await (await createClient()).auth.getUser();
  if (!user?.email || user.email !== process.env.SUPER_ADMIN_EMAIL?.trim())
    redirect("/dashboard");
  return createAdminClient();
}
export async function loadShops(db, now) {
  const shops = await readPages(
    db
      .from("shops")
      .select(
        "id,name,slug,email,city,created_at,storefront_enabled,subscriptions(plan,status,trial_ends_at,current_period_end,monthly_price,created_at)",
      )
      .order("created_at", { ascending: false })
      .order("created_at", {
        referencedTable: "subscriptions",
        ascending: false,
      }),
  );
  return shops.map((row) => shopRecord(row, now));
}
