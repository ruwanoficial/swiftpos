import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

// PATCH — update staff role or active status
export async function PATCH(request, { params }) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("shop_id, role").eq("id", user.id).single();
    if (!["owner", "manager"].includes(profile.role)) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    const body = await request.json();
    if(body.role && (!["manager","cashier"].includes(body.role)||profile.role!=="owner"))
      return NextResponse.json({error:"Only the owner can change staff roles"},{status:403})
    const allowed = ["role", "is_active", "full_name", "phone"];
    const updates = {};
    for (const k of allowed) {
      if (body[k] !== undefined) updates[k] = body[k];
    }

    const { data, error } = await admin.from("users")
      .update(updates).neq("role","owner")
      .eq("id", (await params).id)
      .eq("shop_id", profile.shop_id)
      .select("id, full_name, email, phone, role, is_active")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ staff: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE — remove invite (not actual user)
export async function DELETE(request, { params }) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("shop_id, role").eq("id", user.id).single();
    if (!["owner", "manager"].includes(profile.role)) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    // Delete invite
    const { error } = await admin.from("staff_invites")
      .delete()
      .eq("id", (await params).id)
      .eq("shop_id", profile.shop_id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
