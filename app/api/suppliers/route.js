import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
    const { name, contact_person, phone, email, address, notes } = await request.json();

    if (!name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });

    const { data, error } = await admin.from("suppliers").insert({
      shop_id: profile.shop_id,
      name: name.trim(),
      contact_person: contact_person || null,
      phone: phone || null,
      email: email || null,
      address: address || null,
      notes: notes || null,
    }).select().single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
