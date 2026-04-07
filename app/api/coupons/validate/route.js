import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const { code, orderTotal, customerId } = await req.json();

  if (!code) return NextResponse.json({ error: "Code is required" }, { status: 400 });

  // Find coupon
  const { data: coupon } = await supabase.from("coupon_codes")
    .select("*, coupon_uses(id, customer_id)")
    .eq("shop_id", profile.shop_id)
    .eq("code", code.toUpperCase())
    .single();

  if (!coupon) return NextResponse.json({ error: "Invalid coupon code" }, { status: 404 });
  if (!coupon.is_active) return NextResponse.json({ error: "This coupon is inactive" }, { status: 400 });

  // Check expiry
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    return NextResponse.json({ error: "This coupon has expired" }, { status: 400 });
  }

  // Check max uses
  const totalUses = coupon.coupon_uses?.length ?? 0;
  if (coupon.max_uses && totalUses >= coupon.max_uses) {
    return NextResponse.json({ error: "This coupon has reached its usage limit" }, { status: 400 });
  }

  // Check per-customer limit
  if (customerId && coupon.per_customer_limit) {
    const customerUses = coupon.coupon_uses?.filter(u => u.customer_id === customerId).length ?? 0;
    if (customerUses >= coupon.per_customer_limit) {
      return NextResponse.json({ error: "You have already used this coupon the maximum number of times" }, { status: 400 });
    }
  }

  // Check min order amount
  if (coupon.min_order_amount > 0 && orderTotal < coupon.min_order_amount) {
    return NextResponse.json({
      error: `Minimum order amount is Rs. ${coupon.min_order_amount.toFixed(2)}`,
    }, { status: 400 });
  }

  // Calculate discount
  let discountAmount = 0;
  if (coupon.type === "percentage") {
    discountAmount = (orderTotal * coupon.value) / 100;
  } else {
    discountAmount = Math.min(coupon.value, orderTotal);
  }

  return NextResponse.json({
    coupon: { id: coupon.id, code: coupon.code, type: coupon.type, value: coupon.value },
    discountAmount: Math.round(discountAmount * 100) / 100,
  });
}
