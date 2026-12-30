import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL?.trim();

export async function POST(req) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!SUPER_ADMIN_EMAIL || !user || user.email !== SUPER_ADMIN_EMAIL) {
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

    const icon = formData.get("kind") === "favicon";
    if (file.size > 1048576)
      return NextResponse.json(
        { error: "Use an image under 1 MB." },
        { status: 400 },
      );
    const path = icon
      ? "platform/favicon-" + crypto.randomUUID() + ".png"
      : `platform/marketing-logo.${ext}`;
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (
      icon &&
      (buffer.length < 33 ||
        file.type !== "image/png" ||
        buffer.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" ||
        buffer.readUInt32BE(16) !== buffer.readUInt32BE(20) ||
        buffer.readUInt32BE(16) < 48 ||
        buffer.readUInt32BE(16) > 1024)
    )
      return NextResponse.json(
        { error: "Use a square PNG, 48 to 1024 pixels wide." },
        { status: 400 },
      );
    const admin = createAdminClient();
    const { error: uploadError } = await admin.storage
      .from("platform-assets")
      .upload(path, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) throw uploadError;

    const {
      data: { publicUrl },
    } = admin.storage.from("platform-assets").getPublicUrl(path);

    // Cache-bust the URL so browsers don't serve stale logo
    const url = `${publicUrl}?t=${Date.now()}`;

    // Save to platform_settings
    const { error } = await admin
      .from("platform_settings")
      .upsert(
        {
          key: icon ? "platform_favicon_url" : "marketing_logo_url",
          value: url,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" },
      );

    if (error) throw error;
    revalidatePath("/", "layout");
    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
