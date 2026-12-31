import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase
      .from("users")
      .select("shop_id, id")
      .eq("id", user.id)
      .single();

    if (!profile?.shop_id)
      return NextResponse.json({ error: "No active shop." }, { status: 403 });
    const { data: sub, error: subError } = await admin
      .from("subscriptions")
      .select("plan,trial_ends_at")
      .eq("shop_id", profile.shop_id)
      .single();
    if (subError || !sub)
      return NextResponse.json(
        { error: "Could not verify the subscription." },
        { status: 503 },
      );
    if (sub.plan === "trial" && !(Date.parse(sub.trial_ends_at) > Date.now()))
      return NextResponse.json(
        { error: "Trial ended. Choose a plan in Settings → Billing." },
        { status: 403 },
      );
    const body = await request.json();
    if (body.cashierId && body.cashierId !== user.id)
      return NextResponse.json({error:"Sign in as the cashier who started this sale."},{status:409});
    if (body.shopId && body.shopId !== profile.shop_id)
      return NextResponse.json(
        { error: "Switch back to the shop where this sale was started." },
        { status: 403 },
      );
    const {
      items,
      discount,
      customerId,
      payments: paymentsInput,
      paymentMethod,
      amountPaid,
      changeAmount,
      subtotal,
      discountAmount,
      total,
      couponId,
      couponCode,
      couponDiscount,
      pointsRedeemed,
      pointsDiscount,
    } = body;

    if (!items?.length)
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });

    // Normalize payments — support both split array and legacy single method
    const payments = paymentsInput?.length
      ? paymentsInput
      : [{ method: paymentMethod, amount: amountPaid ?? total }];

    if (
      !Array.isArray(items) ||
      items.some(
        (i) =>
          !Number.isInteger(i.quantity) ||
          i.quantity <= 0 ||
          !Number.isFinite(i.price) ||
          i.price < 0,
      ) ||
      !Number.isFinite(total) ||
      !Number.isFinite(subtotal) ||
      !payments.every((p) => Number.isFinite(p.amount) && p.amount > 0)
    ) {
      return NextResponse.json(
        { error: "Check quantities, prices and payment amounts." },
        { status: 400 },
      );
    }
    if(body.pickupId && body.locationId){
      const {data:main}=await admin.from("locations").select("id").eq("id",body.locationId).eq("shop_id",profile.shop_id).eq("is_default",true).maybeSingle()
      if(!main)return NextResponse.json({error:"Complete online pickups at the main store."},{status:400})
    }
    const header = {
      location_id:body.locationId,
      checkout_key: body.checkoutKey ?? randomUUID(),
      shop_id: profile.shop_id,
      user_id: profile.id,
      customer_id: customerId ?? null,

      status: "completed",
      subtotal,
      discount_amount: discountAmount ?? 0,
      discount_type: discount?.type ?? null,
      discount_value: discount?.value ?? 0,
      tax_amount: 0,
      total,
      coupon_id: couponId ?? null,
      coupon_code: couponCode ?? null,
      coupon_discount: couponDiscount ?? 0,
      points_redeemed: pointsRedeemed ?? 0,
      points_discount: pointsDiscount ?? 0,
      payment_method: payments.length > 1 ? "split" : payments[0].method,
      payment_status: "completed",
      amount_paid: amountPaid ?? total,
      change_amount: changeAmount ?? 0,
      completed_at: body.queuedAt ?? null,
    };
    const orderItems = items.map((item) => ({
      shop_id: profile.shop_id,
      product_id: item.productId,
      variant_id: item.variantId ?? null,
      product_name: item.name,
      variant_name: item.variantName ?? null,
      sku: item.sku ?? null,
      quantity: item.quantity,
      unit_price: item.price,
      cost_price: item.costPrice ?? 0,
      discount_amount: 0,
      tax_amount: 0,
      total: item.price * item.quantity,
    }));

    const paymentRows = payments.map((p) => ({
      shop_id: profile.shop_id,
      method: p.method,
      amount: p.amount,
      status: "completed",
    }));
    const { data: order, error } = body.pickupId?await admin.rpc("market_move",{p_shop:profile.shop_id,p_id:body.pickupId,p_action:"sale",p_data:{order:header,items:orderItems,payments:paymentRows}}):await admin.rpc("pos_register", {
      p_order: header,
      p_items: orderItems,
      p_payments: paymentRows,
    });
    if (error || !order?.id || !order.order_number) {
      console.error("POS register", error?.code, error?.message);
      return NextResponse.json(
        {
          error:
            error?.code === "P0001"
              ? error.message
              : error?.code === "PGRST202"
                ? body.pickupId ? "Apply the phase 21 pickup migration." : "The register needs the Ceylonra phase 16 database migration."
                : "Unable to verify the sale. Check Orders before trying again.",
        },
        { status: error?.code === "P0001" ? 409 : 500 },
      );
    }
    // Fetch customer phone for WhatsApp receipt sharing
    let customerPhone = null;
    if (customerId) {
      const { data: cust } = await admin
        .from("customers")
        .select("phone")
        .eq("shop_id", profile.shop_id)
        .eq("id", customerId)
        .single();
      customerPhone = cust?.phone ?? null;
    }

    return NextResponse.json({
      order: { ...order, customer_phone: customerPhone },
    });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
