import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import crypto from "crypto";
import { createNotification } from "@/lib/notifications";

// PayHere sends a POST with form data to verify payment
export async function POST(request) {
  try {
    const admin = createAdminClient();
    const formData = await request.formData();

    const merchant_id     = formData.get("merchant_id");
    const order_id        = formData.get("order_id");
    const payhere_amount  = formData.get("payhere_amount");
    const payhere_currency = formData.get("payhere_currency");
    const status_code     = formData.get("status_code");
    const md5sig          = formData.get("md5sig");

    // Find the shop by merchant_id
    const { data: shop } = await admin
      .from("shops")
      .select("id, payhere_merchant_id, payhere_merchant_secret, payhere_currency")
      .eq("payhere_merchant_id", merchant_id)
      .single();

    if (!shop) {
      return new NextResponse("Shop not found", { status: 404 });
    }

    // Verify hash: MD5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + MD5(secret).upper)
    const secretHash = crypto.createHash("md5").update(shop.payhere_merchant_secret).digest("hex").toUpperCase();
    const raw = `${merchant_id}${order_id}${payhere_amount}${payhere_currency}${status_code}${secretHash}`;
    const expectedSig = crypto.createHash("md5").update(raw).digest("hex").toUpperCase();

    if (expectedSig !== md5sig?.toUpperCase()) {
      console.error("PayHere webhook hash mismatch");
      return new NextResponse("Invalid signature", { status: 400 });
    }

    // status_code: 2=success, 0=pending, -1=cancelled, -2=failed, -3=chargedback
    const isSuccess = status_code === "2";
    const isFailed  = ["-1", "-2", "-3"].includes(status_code);

    const newPaymentStatus = isSuccess ? "paid" : isFailed ? "failed" : "pending";
    const newOrderStatus   = isSuccess ? "confirmed" : isFailed ? "cancelled" : undefined;

    // Find the storefront order
    const { data: order } = await admin
      .from("storefront_orders")
      .select("id, shop_id, customer_name, order_number, total")
      .eq("payhere_order_id", order_id)
      .single();

    if (order) {
      const updates = { payment_status: newPaymentStatus };
      if (newOrderStatus) updates.status = newOrderStatus;
      await admin.from("storefront_orders").update(updates).eq("id", order.id);

      if (isSuccess) {
        await createNotification(order.shop_id, {
          type: "storefront_order",
          title: `Payment received for ${order.order_number}`,
          body: `${order.customer_name} paid ${payhere_amount} ${payhere_currency}`,
          link: "/storefront-admin",
        });
      }
    }

    return new NextResponse("OK", { status: 200 });
  } catch (err) {
    console.error("PayHere webhook error:", err);
    return new NextResponse("Error", { status: 500 });
  }
}
