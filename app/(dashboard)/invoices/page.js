import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import InvoicesClient from "./InvoicesClient";

export const metadata = { title: "Invoices" };

export default async function InvoicesPage() {
  const supabase = await createClient();
  const admin = createAdminClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const shopId = profile.shop_id;

  const [{ data: invoices }, { data: customers }, { data: products }, { data: shop }] = await Promise.all([
    admin.from("invoices")
      .select("*, invoice_items(*)")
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
      .select("name, email, phone, address_line1, city, country, logo_url, pos_settings, tax_name, tax_rate")
      .eq("id", shopId)
      .single(),
  ]);

  return (
    <InvoicesClient
      invoices={invoices ?? []}
      customers={customers ?? []}
      products={products ?? []}
      shop={shop}
    />
  );
}
