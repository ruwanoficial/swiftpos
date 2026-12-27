import {receiptShop,calendar,orderRows} from "@/lib/utils/sales.mjs";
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

  if(!profile?.shop_id)return null;
  const shopId = profile.shop_id;

  const last30 = subDays(new Date(), 30).toISOString();

  const [
    orders,
    { data: storefrontOrders },
    shop,
  ] = await Promise.all([
    orderRows(supabase,shopId,"order_number,total,subtotal,discount_amount,tax_amount,change_amount,status,payment_method,notes,customers(id,name,phone)"),

    supabase
      .from("storefront_orders")
      .select("id, order_number, total, subtotal, discount_amount, tax_amount, status, payment_status, payment_method, delivery_method, delivery_notes, customer_name, customer_phone, customer_email, customer_address, notes, items, created_at, updated_at")
      .eq("shop_id", shopId)
      .gte("created_at", last30)
      .order("created_at", { ascending: false }),

    receiptShop(supabase,shopId),
  ]);

  const clock=calendar(shop.timezone)
  const today=clock.day(Date.now())
  const posOrders=orders.filter(o=>Date.parse(o.completed_at)>=Date.parse(last30))
  // Today's POS stats
  const todayPos = (posOrders ?? []).filter(o =>
    o.completed_at && clock.day(o.completed_at) === today && ["completed","partially_refunded"].includes(o.status)
  );
  const todayRevenue = todayPos.reduce((s, o) => s + Number(o.total)-Number(o.refund_amount??0), 0);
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
