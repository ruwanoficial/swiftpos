import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
    const shopId = profile.shop_id;

    const body = await request.json();
    const { category_id, amount, description, expense_date, notes, is_recurring, recur_interval } = body;

    if (!amount || !description || !expense_date) {
      return NextResponse.json({ error: "amount, description, and expense_date are required" }, { status: 400 });
    }

    // Snapshot category name
    let category_name = null;
    if (category_id) {
      const { data: cat } = await supabase.from("expense_categories").select("name").eq("id", category_id).single();
      category_name = cat?.name ?? null;
    }

    const { data, error } = await admin.from("expenses").insert({
      shop_id: shopId,
      category_id: category_id ?? null,
      category_name,
      amount: parseFloat(amount),
      description,
      expense_date,
      notes: notes ?? null,
      is_recurring: is_recurring ?? false,
      recur_interval: is_recurring ? recur_interval : null,
      created_by: user.id,
    }).select("*, expense_categories(name, color, icon)").single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ expense: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
