import { createClient } from "@/lib/supabase/server";
import { startOfDay, subDays } from "date-fns";
import MobileOrdersClient from "./MobileOrdersClient";

export const metadata = { title: "Orders" };

export default async function MobileOrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("users")
    .select("shop_id")
    .eq("id", user.id)
    .single();

  const shopId = profile.shop_id;
  const today = startOfDay(new Date());
  const last30 = subDays(new Date(), 30).toISOString();

  const [
    { data: posOrders },
    { data: storefrontOrders },
    { data: shop },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("id, order_number, total, subtotal, discount_amount, tax_amount, change_amount, status, payment_method, completed_at, notes, customers(id, name, phone)")
      .eq("shop_id", shopId)
      .gte("completed_at", last30)
      .order("completed_at", { ascending: false }),

    supabase
      .from("storefront_orders")
      .select("id, order_number, total, subtotal, discount_amount, tax_amount, status, payment_status, payment_method, delivery_method, delivery_notes, customer_name, customer_phone, customer_email, customer_address, notes, items, created_at, updated_at")
      .eq("shop_id", shopId)
      .gte("created_at", last30)
      .order("created_at", { ascending: false }),

    supabase
      .from("shops")
      .select("name, phone, address_line1, city, logo_url, receipt_header, receipt_footer, receipt_show_tax, tax_name")
      .eq("id", shopId)
      .single(),
  ]);

  // Today's POS stats
  const todayPos = (posOrders ?? []).filter(o =>
    o.completed_at && new Date(o.completed_at) >= today && o.status === "completed"
  );
  const todayRevenue = todayPos.reduce((s, o) => s + Number(o.total), 0);
  const pendingOnline = (storefrontOrders ?? []).filter(o => o.status === "pending").length;

  return (
    <MobileOrdersClient
      posOrders={posOrders ?? []}
      storefrontOrders={storefrontOrders ?? []}
      shop={shop}
      todayRevenue={todayRevenue}
      todayOrders={todayPos.length}
      pendingOnline={pendingOnline}
    />
  );
}
