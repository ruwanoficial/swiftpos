import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL;

async function assertSuperAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.email !== SUPER_ADMIN_EMAIL) {
    throw new Error("Unauthorized");
  }
}

// GET — fetch current branding settings
export async function GET() {
  try {
    await assertSuperAdmin();
    const admin = createAdminClient();
    const { data } = await admin
      .from("platform_settings")
      .select("key, value")
      .in("key", ["marketing_logo_url"]);

    const settings = Object.fromEntries((data ?? []).map(r => [r.key, r.value]));
    return NextResponse.json(settings);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}

// POST — upsert a setting value (JSON body: { key, value })
export async function POST(req) {
  try {
    await assertSuperAdmin();
    const { key, value } = await req.json();

    const allowed = ["marketing_logo_url"];
    if (!allowed.includes(key)) {
      return NextResponse.json({ error: "Unknown key" }, { status: 400 });
    }

    const admin = createAdminClient();
    const { error } = await admin.from("platform_settings").upsert(
      { key, value, updated_at: new Date().toISOString() },
      { onConflict: "key" }
    );
    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// DELETE — clear a setting
export async function DELETE(req) {
  try {
    await assertSuperAdmin();
    const { key } = await req.json();
    const admin = createAdminClient();
    await admin.from("platform_settings").delete().eq("key", key);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
