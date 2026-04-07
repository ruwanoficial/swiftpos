import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const body = await req.json();

  const { data, error } = await supabase.from("coupon_codes").insert({
    shop_id: profile.shop_id,
    code: body.code?.toUpperCase(),
    description: body.description || null,
    type: body.type,
    value: body.value,
    min_order_amount: body.min_order_amount ?? 0,
    max_uses: body.max_uses ?? null,
    per_customer_limit: body.per_customer_limit ?? 1,
    expires_at: body.expires_at || null,
    is_active: body.is_active ?? true,
  }).select().single();

  if (error) {
    if (error.code === "23505") return NextResponse.json({ error: "A coupon with this code already exists" }, { status: 409 });
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
