import {domainNotice} from "@/lib/email/events"
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const fail = (error, status = 400) => Response.json({ error }, { status });
const conflict = () =>
  fail("This request has changed. Refresh to see the latest details.", 409);
function notify(row){if(!row.error&&row.data)domainNotice(row.data);return result(row)}
function result({ data, error }) {
  if (error)
    return error.code === "23505"
      ? conflict()
      : fail("Domain service unavailable. Contact Ceylonra support.", 503);
  return data ? Response.json(data) : conflict();
}

async function handle(req) {
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return fail("Sign in again.", 401);
  const db = createAdminClient();
  const requests = () => db.from("domain_requests");
  if (req.nextUrl.searchParams.has("admin")) {
    const email = process.env.SUPER_ADMIN_EMAIL?.trim();
    if (!email || user.email !== email) return fail("Access denied.", 403);
    if (req.method === "GET")
      return result(
        await requests()
          .select("*,shops(name,slug)")
          .order("created_at", { ascending: false }),
      );
    const body = await req.json().catch(() => null);
    if (
      typeof body?.locked === "boolean" &&
      typeof body.id === "string" &&
      Number.isInteger(body.revision)
    ) {
      return result(
        await requests()
          .update({ locked: body.locked, revision: body.revision + 1 })
          .eq("id", body.id)
          .eq("revision", body.revision)
          .select("*,shops(name,slug)")
          .maybeSingle(),
      );
    }
    if (
      !body ||
      !Number.isInteger(body.revision) ||
      typeof body.id !== "string" ||
      !["confirmed", "published", "connected"].includes(body.status) ||
      typeof body.note !== "string" ||
      body.note.length > 1500 ||
      !Array.isArray(body.records) ||
      body.records.length > 20
    )
      return fail("Invalid request.");
    const records = [];
    for (const row of body.records) {
      if (
        !["A", "AAAA", "CNAME", "TXT", "MX", "NS", "CAA"].includes(row?.type) ||
        !["host", "value", "ttl"].every((k) => typeof row[k] === "string") ||
        !row.host.trim() ||
        !row.value.trim() ||
        row.host.length > 255 ||
        row.value.length > 4096 ||
        row.ttl.length > 32
      )
        return fail("Check each record type, name, value and TTL.");
      records.push({
        type: row.type,
        host: row.host.trim(),
        value: row.value.trim(),
        ttl: row.ttl.trim(),
      });
    }
    if (body.status !== "confirmed" && !records.length)
      return fail("Add at least one record before publishing.");
    const allowed = {
      confirmed: [
        "saved",
        "requested",
        "confirmed",
        "published",
        "checking",
        "connected",
      ],
      published: ["confirmed", "published", "checking", "connected"],
      connected: ["checking", "published", "connected"],
    };
    return notify(
      await requests()
        .update({
          status: body.status,
          records,
          note: body.note.trim(),
          revision: body.revision + 1,
        })
        .in("status", allowed[body.status])
        .eq("id", body.id)
        .eq("revision", body.revision)
        .select("*,shops(name,slug)")
        .maybeSingle(),
    );
  }
  const { data: profile } = await db
    .from("users")
    .select("shop_id,role,is_active")
    .eq("id", user.id)
    .single();
  if (
    !profile?.is_active ||
    !profile.shop_id ||
    !["owner", "manager"].includes(profile.role)
  )
    return fail("Only shop owners and managers can request DNS setup.", 403);
  const shop_id = profile.shop_id;
  if (req.method === "GET") {
    const { data, error } = await requests().select("*").eq("shop_id", shop_id);
    return result({
      data: data?.map((row) =>
        ["saved", "requested", "confirmed"].includes(row.status)
          ? { ...row, records: [], note: "" }
          : row,
      ),
      error,
    });
  }
  const body = await req.json().catch(() => null);
  if (!["storefront", "pos"].includes(body?.kind))
    return fail("Choose a domain.");
  const { kind, domain } = body;
  if (body.action === "check") {
    if (!Number.isInteger(body.revision)) return conflict();
    return notify(
      await requests()
        .update({ status: "checking", revision: body.revision + 1 })
        .eq("shop_id", shop_id)
        .eq("id", body.id)
        .eq("kind", kind)
        .eq("domain", domain)
        .eq("status", "published")
        .eq("revision", body.revision)
        .select()
        .maybeSingle(),
    );
  }
  if (!Number.isInteger(body.revision) || typeof domain !== "string" || !domain)
    return fail("Save your domain first.");
  return notify(
    await requests()
      .update({ status: "requested", revision: body.revision + 1 })
      .eq("shop_id", shop_id)
      .eq("kind", kind)
      .eq("domain", domain)
      .eq("revision", body.revision)
      .eq("status", "saved")
      .select()
      .maybeSingle(),
  );
}
export { handle as GET, handle as POST };
