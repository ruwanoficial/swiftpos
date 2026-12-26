import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase
      .from("users")
      .select("shop_id, id")
      .eq("id", user.id)
      .single();

    const body = await request.json();
    const {
      items, discount, customerId, payments: paymentsInput, paymentMethod,
      amountPaid, changeAmount, subtotal, discountAmount, total,
      couponId, couponCode, couponDiscount,
      pointsRedeemed, pointsDiscount,
    } = body;

    if (!items?.length) return NextResponse.json({ error: "Cart is empty" }, { status: 400 });

    // Normalize payments — support both split array and legacy single method
    const payments = paymentsInput?.length
      ? paymentsInput
      : [{ method: paymentMethod, amount: amountPaid ?? total }];

    // Generate order number
    const { data: orderNumber } = await admin.rpc("generate_document_number", {
      p_shop_id: profile.shop_id,
      p_type: "order",
    });


    const header = {
        shop_id: profile.shop_id,
        user_id: profile.id,
        customer_id: customerId ?? null,
        order_number: orderNumber,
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
        payment_method: paymentMethod,
        payment_status: "completed",
        amount_paid: amountPaid,
        change_amount: changeAmount ?? 0,
        completed_at: new Date().toISOString(),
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


    const paymentRows = payments.map(p => ({

        shop_id: profile.shop_id,
        method: p.method,
        amount: p.amount,
        status: "completed",
      }));
    const {data:store,error:shopError}=await admin.from("shops").select("storefront_theme").eq("id",profile.shop_id).single()
    if(shopError)throw shopError
    let order;
    if(store.storefront_theme==="newline"){
      const result=await admin.rpc("newline_register",{p_order:header,p_items:orderItems,p_payments:paymentRows})
      if(result.error)throw result.error
      order=result.data
    }else{
      const result=await admin.from("orders").insert(header).select().single()
      if(result.error)throw result.error
      order=result.data
      const {error}=await admin.from("order_items").insert(orderItems.map(row=>({...row,order_id:order.id})))
      if(error)throw error
      await admin.from("payments").insert(paymentRows.map(row=>({...row,order_id:order.id})))
    }
    // Handle coupon use tracking
    if (couponId) {
      await admin.from("coupon_uses").insert({
        coupon_id: couponId,
        shop_id: profile.shop_id,
        order_id: order.id,
        customer_id: customerId ?? null,
        discount_amount: couponDiscount ?? 0,
      });
      const {error:couponError}=await admin.rpc("increment_coupon_uses", {p_coupon_id:couponId});
      if(couponError){
        const {data}=await admin.from("coupon_codes").select("uses_count").eq("shop_id",profile.shop_id).eq("id",couponId).single()
        if(data)await admin.from("coupon_codes").update({uses_count:(data.uses_count??0)+1}).eq("shop_id",profile.shop_id).eq("id",couponId)
      }
    }

    // Handle loyalty points
    if (customerId) {
      const { data: loyaltyProg } = await admin.from("loyalty_programs")
        .select("is_active, rupees_per_point, points_per_rupee, tier_silver_threshold, tier_gold_threshold")
        .eq("shop_id", profile.shop_id)
        .maybeSingle();

      if (loyaltyProg?.is_active) {
        const { data: customer } = await admin.from("customers")
          .select("points_balance, lifetime_points")
          .eq("id", customerId)
          .single();

        const currentBalance = customer?.points_balance ?? 0;
        const currentLifetime = customer?.lifetime_points ?? 0;

        const pointsEarned = Math.floor(total / (loyaltyProg.rupees_per_point ?? 100));
        let newBalance = currentBalance + pointsEarned - (pointsRedeemed ?? 0);
        if (newBalance < 0) newBalance = 0;
        const newLifetime = currentLifetime + pointsEarned;

        // Determine tier
        const goldThreshold = loyaltyProg.tier_gold_threshold ?? 2000;
        const silverThreshold = loyaltyProg.tier_silver_threshold ?? 500;
        const tier = newLifetime >= goldThreshold ? "gold" : newLifetime >= silverThreshold ? "silver" : "bronze";

        await admin.from("customers").update({
          points_balance: newBalance,
          lifetime_points: newLifetime,
          loyalty_tier: tier,
        }).eq("id", customerId);

        if (pointsEarned > 0) {
          await admin.from("points_transactions").insert({
            shop_id: profile.shop_id, customer_id: customerId, order_id: order.id,
            type: "earned", points: pointsEarned, balance_after: newBalance,
            notes: `Earned from order ${order.order_number}`,
          });
        }
        if ((pointsRedeemed ?? 0) > 0) {
          await admin.from("points_transactions").insert({
            shop_id: profile.shop_id, customer_id: customerId, order_id: order.id,
            type: "redeemed", points: -(pointsRedeemed), balance_after: newBalance,
            notes: `Redeemed for Rs. ${(pointsDiscount ?? 0).toFixed(2)} discount`,
          });
        }

        // Attach points info to order
        await admin.from("orders").update({ points_earned: pointsEarned }).eq("id", order.id);
      }
    }

    // Fetch customer phone for WhatsApp receipt sharing
    let customerPhone = null;
    if (customerId) {
      const { data: cust } = await admin.from("customers").select("phone").eq("id", customerId).single();
      customerPhone = cust?.phone ?? null;
    }

    return NextResponse.json({ order: { ...order, customer_phone: customerPhone } });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
