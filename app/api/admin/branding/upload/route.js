import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL;

export async function POST(req) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.email !== SUPER_ADMIN_EMAIL) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

    const ext = file.name.split(".").pop().toLowerCase();
    const allowed = ["png", "jpg", "jpeg", "svg", "webp"];
    if (!allowed.includes(ext)) {
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
    }

    const path = `platform/marketing-logo.${ext}`;
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const admin = createAdminClient();
    const { error: uploadError } = await admin.storage
      .from("platform-assets")
      .upload(path, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = admin.storage
      .from("platform-assets")
      .getPublicUrl(path);

    // Cache-bust the URL so browsers don't serve stale logo
    const url = `${publicUrl}?t=${Date.now()}`;

    // Save to platform_settings
    await admin.from("platform_settings").upsert(
      { key: "marketing_logo_url", value: url, updated_at: new Date().toISOString() },
      { onConflict: "key" }
    );

    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
