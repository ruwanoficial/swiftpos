import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const body = await req.json();

  const { data, error } = await supabase.from("promotions").insert({
    shop_id: profile.shop_id,
    name: body.name, description: body.description || null,
    type: body.type, value: body.value,
    scope: body.scope,
    category_id: body.category_id || null,
    product_id: body.product_id || null,
    min_order_amount: body.min_order_amount ?? 0,
    buy_quantity: body.buy_quantity ?? 1,
    get_quantity: body.get_quantity ?? 1,
    starts_at: body.starts_at || null,
    ends_at: body.ends_at || null,
    is_active: body.is_active ?? true,
  }).select().single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
