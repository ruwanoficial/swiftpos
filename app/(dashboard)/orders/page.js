import { createClient } from "@/lib/supabase/server";
import { orderRows, calendar, receiptShop } from "@/lib/utils/sales.mjs";
import OrdersClient from "./OrdersClient";

export const metadata = { title: "Orders" };

export default async function OrdersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("users")
    .select("shop_id")
    .eq("id", user.id)
    .single();
  if (!profile?.shop_id) return null;
  const shopId = profile.shop_id;
  try {
    const [orders, shop] = await Promise.all([
      orderRows(
        supabase,
        shopId,
        "order_number,total,subtotal,discount_amount,tax_amount,change_amount,status,payment_method,notes,users(full_name),customers(id,name,phone)",
      ),
      receiptShop(supabase, shopId),
    ]);

    const clock = calendar(shop.timezone);
    return (
      <OrdersClient
        orders={orders.map((o) => ({
          ...o,
          localDate: clock.local(o.completed_at),
        }))}
        shop={shop}
      />
    );
  } catch (error) {
    console.error("[orders]", error.code ?? error.message);
    return (
      <div role="alert" className="p-6 text-rose-500">
        Unable to load order history.{" "}
        <a href="/orders" className="underline">
          Retry
        </a>
      </div>
    );
  }
}
