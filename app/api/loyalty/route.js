import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const body = await req.json();

  const payload = {
    shop_id: profile.shop_id,
    is_active: body.is_active ?? true,
    rupees_per_point: body.rupees_per_point ?? 100,
    points_per_rupee: body.points_per_rupee ?? 10,
    tier_silver_threshold: body.tier_silver_threshold ?? 500,
    tier_gold_threshold: body.tier_gold_threshold ?? 2000,
    points_expiry_days: body.points_expiry_days ?? null,
  };

  // Upsert (create or update)
  const { data, error } = await supabase.from("loyalty_programs")
    .upsert(payload, { onConflict: "shop_id" })
    .select().single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
