import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import ExpensesClient from "./ExpensesClient";

export const metadata = { title: "Expenses" };

export default async function ExpensesPage() {
  const supabase = await createClient();
  const admin = createAdminClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const shopId = profile.shop_id;

  // Seed default categories if none exist
  const { count } = await supabase.from("expense_categories").select("id", { count: "exact", head: true }).eq("shop_id", shopId);
  if (count === 0) {
    await admin.from("expense_categories").insert([
      { shop_id: shopId, name: "Rent",        color: "#193fb9", icon: "home" },
      { shop_id: shopId, name: "Utilities",   color: "#0EA5E9", icon: "zap" },
      { shop_id: shopId, name: "Salary",      color: "#10B981", icon: "users" },
      { shop_id: shopId, name: "Transport",   color: "#F59E0B", icon: "truck" },
      { shop_id: shopId, name: "Maintenance", color: "#EF4444", icon: "wrench" },
      { shop_id: shopId, name: "Marketing",   color: "#EC4899", icon: "megaphone" },
      { shop_id: shopId, name: "Packaging",   color: "#ee5e22", icon: "package" },
      { shop_id: shopId, name: "Other",       color: "#6B7280", icon: "more-horizontal" },
    ]);
  }

  const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29); thirtyDaysAgo.setHours(0,0,0,0);

  const [{ data: expenses }, { data: categories }, { data: revenueData }] = await Promise.all([
    supabase.from("expenses")
      .select("*, expense_categories(name, color, icon)")
      .eq("shop_id", shopId)
      .order("expense_date", { ascending: false })
      .limit(200),

    supabase.from("expense_categories")
      .select("id, name, color, icon")
      .eq("shop_id", shopId)
      .order("name"),

    // Revenue for cash flow comparison
    supabase.from("orders")
      .select("total, completed_at")
      .eq("shop_id", shopId)
      .eq("status", "completed")
      .gte("completed_at", thirtyDaysAgo.toISOString()),
  ]);

  return (
    <ExpensesClient
      expenses={expenses ?? []}
      categories={categories ?? []}
      revenueData={revenueData ?? []}
    />
  );
}
