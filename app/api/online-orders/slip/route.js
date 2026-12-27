import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
export async function GET(request) {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return new Response(null, { status: 401 });
  const { data: profile } = await db
    .from("users")
    .select("shop_id,role")
    .eq("id", user.id)
    .eq("is_active", true)
    .single();
  if (!profile?.shop_id || !["owner", "manager"].includes(profile.role))
    return new Response(null, { status: 403 });
  const { data } = await createAdminClient()
    .from("storefront_payment_slips")
    .select("mime,slip")
    .eq("shop_id", profile.shop_id)
    .eq("order_id", request.nextUrl.searchParams.get("id"))
    .single();
  if (!data) return new Response(null, { status: 404 });
  return new Response(Buffer.from(data.slip, "base64"), {
    headers: {
      "Content-Type": data.mime,
      "Content-Disposition":
        "attachment; filename=receipt." + data.mime.split("/")[1],
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
