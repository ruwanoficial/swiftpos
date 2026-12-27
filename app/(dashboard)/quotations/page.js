import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import QuotationsClient from "./QuotationsClient";

export const metadata = { title: "Quotations" };

export default async function QuotationsPage() {
  const supabase = await createClient();
  const admin = createAdminClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const shopId = profile.shop_id;

  const [{ data: quotations }, { data: customers }, { data: products }, { data: shop }] = await Promise.all([
    admin.from("quotations")
      .select("*, quotation_items(*)")
      .eq("shop_id", shopId)
      .order("created_at", { ascending: false })
      .limit(200),

    supabase.from("customers")
      .select("id, name, email, phone, address:address_line1")
      .eq("shop_id", shopId)
      .order("name"),

    supabase.from("products")
      .select("id, name, selling_price, sku")
      .eq("shop_id", shopId)
      .eq("is_active", true)
      .order("name")
      .limit(500),

    supabase.from("shops")
      .select("name, email, phone, address_line1, city, country, logo_url, tax_name, tax_rate")
      .eq("id", shopId)
      .single(),
  ]);

  return (
    <QuotationsClient
      quotations={quotations ?? []}
      customers={customers ?? []}
      products={products ?? []}
      shop={shop}
    />
  );
}
