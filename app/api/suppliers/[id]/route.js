import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function getShopId(supabase, userId) {
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", userId).single();
  return profile?.shop_id;
}

export async function PATCH(request, { params }) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const shopId = await getShopId(supabase, user.id);
    const { id } = await params;
    const { name, contact_person, phone, email, address, notes } = await request.json();

    const { data, error } = await admin.from("suppliers")
      .update({ name, contact_person: contact_person || null, phone: phone || null, email: email || null, address: address || null, notes: notes || null, updated_at: new Date().toISOString() })
      .eq("id", id).eq("shop_id", shopId)
      .select().single();

    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(data);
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

    const shopId = await getShopId(supabase, user.id);
    const { id } = await params;

    await admin.from("suppliers").delete().eq("id", id).eq("shop_id", shopId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
