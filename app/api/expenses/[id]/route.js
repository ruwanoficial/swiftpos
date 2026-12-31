import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function PATCH(request, { params }) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
    const shopId = profile.shop_id;
    const {id:recordId}=await params;
    const {data:visible}=await supabase.from("expenses").select("id").eq("id",recordId).eq("shop_id",shopId).maybeSingle();
    if(!visible)return NextResponse.json({error:"Record not available at this location"},{status:404});

    const body = await request.json();
    const { category_id, amount, description, expense_date, notes, is_recurring, recur_interval } = body;

    const updates = {};
    if (category_id !== undefined) {
      updates.category_id = category_id;
      if (category_id) {
        const { data: cat } = await supabase.from("expense_categories").select("name").eq("id", category_id).single();
        updates.category_name = cat?.name ?? null;
      } else {
        updates.category_name = null;
      }
    }
    if (amount !== undefined) updates.amount = parseFloat(amount);
    if (description !== undefined) updates.description = description;
    if (expense_date !== undefined) updates.expense_date = expense_date;
    if (notes !== undefined) updates.notes = notes;
    if (is_recurring !== undefined) {
      updates.is_recurring = is_recurring;
      updates.recur_interval = is_recurring ? recur_interval : null;
    }

    const { data, error } = await admin
      .from("expenses")
      .update(updates)
      .eq("id", recordId)
      .eq("shop_id", shopId)
      .select("*, expense_categories(name, color, icon)")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ expense: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
    const shopId = profile.shop_id;
    const {id:recordId}=await params;
    const {data:visible}=await supabase.from("expenses").select("id").eq("id",recordId).eq("shop_id",shopId).maybeSingle();
    if(!visible)return NextResponse.json({error:"Record not available at this location"},{status:404});

    const { error } = await admin
      .from("expenses")
      .delete()
      .eq("id", recordId)
      .eq("shop_id", shopId);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
