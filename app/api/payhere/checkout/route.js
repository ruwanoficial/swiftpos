import { PLATFORM_URL } from "@/lib/utils/domains.mjs";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import crypto from "crypto";

// PayHere hash: MD5(merchant_id + order_id + amount + currency + MD5(secret).toUpperCase())
function buildPayHereHash(merchantId, orderId, amount, currency, secret) {
  const secretHash = crypto.createHash("md5").update(secret).digest("hex").toUpperCase();
  const raw = `${merchantId}${orderId}${amount}${currency}${secretHash}`;
  return crypto.createHash("md5").update(raw).digest("hex").toUpperCase();
}

export async function POST(request) {
  try {
    const admin = createAdminClient();
    const body = await request.json();
    const { shop_id, storefront_order_id, order_number, amount, customer_name, customer_email, customer_phone } = body;

    if (!shop_id || !storefront_order_id || !amount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const { data: shop } = await admin
      .from("shops")
      .select("payhere_enabled, payhere_sandbox, payhere_merchant_id, payhere_merchant_secret, payhere_currency, name")
      .eq("id", shop_id)
      .single();

    if (!shop?.payhere_enabled) {
      return NextResponse.json({ error: "PayHere not enabled for this shop" }, { status: 400 });
    }
    if (!shop.payhere_merchant_id || !shop.payhere_merchant_secret) {
      return NextResponse.json({ error: "PayHere not configured" }, { status: 400 });
    }

    const currency = shop.payhere_currency ?? "LKR";
    const formattedAmount = Number(amount).toFixed(2);
    const orderId = order_number ?? storefront_order_id;

    const hash = buildPayHereHash(
      shop.payhere_merchant_id,
      orderId,
      formattedAmount,
      currency,
      shop.payhere_merchant_secret
    );

    const baseUrl = process.env.NODE_ENV === "production" ? PLATFORM_URL : (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000");
    const payHereUrl = shop.payhere_sandbox
      ? "https://sandbox.payhere.lk/pay/checkout"
      : "https://www.payhere.lk/pay/checkout";

    const checkoutData = {
      merchant_id:   shop.payhere_merchant_id,
      return_url:    `${baseUrl}/api/payhere/return?order_id=${storefront_order_id}`,
      cancel_url:    `${baseUrl}/api/payhere/cancel?order_id=${storefront_order_id}`,
      notify_url:    `${baseUrl}/api/payhere/webhook`,
      order_id:      orderId,
      items:         `Order from ${shop.name}`,
      currency:      currency,
      amount:        formattedAmount,
      first_name:    customer_name?.split(" ")[0] ?? "Customer",
      last_name:     customer_name?.split(" ").slice(1).join(" ") ?? "",
      email:         customer_email ?? "noreply@example.com",
      phone:         customer_phone ?? "",
      address:       "",
      city:          "",
      country:       "Sri Lanka",
      hash,
    };

    // Update storefront order with payhere_order_id
    await admin.from("storefront_orders")
      .update({ payhere_order_id: orderId, payment_method: "payhere" })
      .eq("id", storefront_order_id);

    return NextResponse.json({ checkoutData, payHereUrl });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
