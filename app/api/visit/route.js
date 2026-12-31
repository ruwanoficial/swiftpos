import { createAdminClient } from "@/lib/supabase/admin";
import { PLATFORM_URL, MARKETING_ORIGIN } from "@/lib/utils/domains.mjs";
import { pages, sources } from "@/lib/visitors.mjs";
import { z } from "zod";
const schema = z
  .object({
    path: z.enum(Object.keys(pages)),
    id: z.string().uuid(),
    source: z.enum(sources),
  })
  .strict();
export async function POST(req) {
  const h = req.headers,
    ua = h.get("user-agent") || "",
    origin = h.get("origin");
  const empty = () => new Response(null, { status: 204 });
  if (
    ![PLATFORM_URL, MARKETING_ORIGIN].includes(origin) ||
    new URL(origin).host !== h.get("host") ||
    h.get("content-type") !== "application/json" ||
    !h.get("content-length") ||
    Number(h.get("content-length")) > 256 ||
    /bot|crawler|spider|headless|preview|lighthouse/i.test(ua) ||
    h.get("dnt") === "1" ||
    h.get("sec-gpc") === "1"
  )
    return empty();
  const input = schema.safeParse(await req.json().catch(() => null));
  if (!input.success) return empty();
  const { path, id, source } = input.data;
  const device = /ipad|tablet/i.test(ua)
    ? "Tablet"
    : /mobi|android/i.test(ua)
      ? "Mobile"
      : "Desktop";
  const { error } = await createAdminClient().rpc("record_platform_visit", {
    p_id: id,
    p_page: path,
    p_source: source,
    p_device: device,
  });
  if (error && error.code !== "PGRST202")
    console.error("[visitors]", error.code);
  return empty();
}
