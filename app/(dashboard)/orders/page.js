import { createClient } from "@/lib/supabase/server";
import OrdersClient from "./OrdersClient";

export const metadata = { title: "Orders" };

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const shopId = profile.shop_id;

  const [{ data: orders }, { data: shop }] = await Promise.all([
    supabase
      .from("orders")
      .select("id, order_number, total, subtotal, discount_amount, tax_amount, change_amount, status, payment_method, completed_at, notes, customers(id, name, phone)")
      .eq("shop_id", shopId)
      .order("completed_at", { ascending: false }),

    supabase
      .from("shops")
      .select("name, phone, address_line1, city, logo_url, receipt_header, receipt_footer, receipt_show_logo, receipt_show_tax, tax_name, tax_rate")
      .eq("id", shopId)
      .single(),
  ]);

  return <OrdersClient orders={orders ?? []} shop={shop} />;
}
