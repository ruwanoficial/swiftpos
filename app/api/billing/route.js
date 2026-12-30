import {billingNotice} from "@/lib/email/events"
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { PLAN_LIMITS } from "@/lib/billing-plans.mjs";

const json = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const fail = (error, status = 400) => json({ error }, status);
const dbError = (e) =>
  e.code === "23505"
    ? fail(
        "There is already a pending payment for this shop or this reference was approved before.",
        409,
      )
    : fail(
        ["42P01", "PGRST205", "PGRST202"].includes(e.code)
          ? "The administrator must install the phase 18 billing migration."
          : "Billing could not be updated. Refresh and check the payment status.",
        503,
      );

async function handle(req) {
  const userDb = await createClient();
  const {
    data: { user },
  } = await userDb.auth.getUser();
  if (!user) return fail("Please sign in.", 401);
  const admin =
    !!user.email && user.email === process.env.SUPER_ADMIN_EMAIL?.trim();
  const db = createAdminClient();
  let shop;
  if (!admin) {
    const { data } = await db
      .from("users")
      .select("shop_id")
      .eq("id", user.id)
      .eq("role", "owner")
      .eq("is_active", true)
      .maybeSingle();
    if (!data?.shop_id)
      return fail("Only shop owners can manage subscription payments.", 403);
    shop = data.shop_id;
  }
  const params = new URL(req.url).searchParams;
  if (req.method === "GET") {
    if (params.has("slip")) {
      if (!admin) return fail("Access denied.", 403);
      const { data } = await db
        .from("billing_transfers")
        .select("slip,mime")
        .eq("id", params.get("slip"))
        .maybeSingle();
      if (!data?.slip) return fail("Slip unavailable.", 404);
      return new Response(Buffer.from(data.slip, "base64"), {
        headers: {
          "Content-Type": data.mime,
          "Cache-Control": "private, no-store",
          "Content-Disposition": "inline",
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": "default-src 'none'; sandbox",
        },
      });
    }
    const { data: bank, error } = await db
      .from("billing_bank")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error) return dbError(error);
    const start = Math.max(0, Number.parseInt(params.get("offset")) || 0);
    let query = db
      .from("billing_transfers")
      .select(
        "id,created_at,plan,amount,method,reference,status,note,paid_until,reviewed_at,mime" +
          (admin ? ",shops(name,slug),bank_snapshot" : ""),
      );
    if (!admin) query = query.eq("shop_id", shop);
    if (params.get("pending") === "1") query = query.eq("status", "pending");
    const result = await query
      .order("created_at", { ascending: false })
      .order("id")
      .range(start, start + 20);
    if (result.error) return dbError(result.error);
    return json({
      bank: admin || bank?.enabled ? bank : null,
      rows: result.data.slice(0, 20),
      more: result.data.length > 20,
    });
  }
  if (
    req.headers.get("sec-fetch-site") === "cross-site" ||
    req.headers.get("x-billing") !== "1"
  )
    return fail("Invalid request.", 403);
  if (Number(req.headers.get("content-length")) > 2300000)
    return fail("Upload a slip under 2 MB.");
  const form = await req.formData();
  const val = (k) => String(form.get(k) ?? "").trim();
  const action = val("action");
  if (!admin && action !== "submit") return fail("Access denied.", 403);
  if (action === "bank") {
    const bank = val("bank"),
      account = val("account"),
      holder = val("holder"),
      branch = val("branch");
    if (
      [bank, account, holder].some((v) => !v) ||
      [bank, account, holder, branch].some((v) => v.length > 120)
    )
      return fail("Check the bank, account holder and account number.");
    const { error } = await db
      .from("billing_bank")
      .upsert({
        id: 1,
        bank,
        account,
        holder,
        branch,
        enabled: val("enabled") === "on",
        revision: crypto.randomUUID(),
      });
    return error ? dbError(error) : json({ ok: true });
  }
  if (["approve", "reject"].includes(action)) {
    const id = val("id"),
      note = val("note");
    if (note.length > 500 || (!note && action === "reject"))
      return fail(
        "Give the owner a reason for rejection (up to 500 characters).",
      );
    const { data } = await db
      .from("billing_transfers")
      .select("plan,shop_id")
      .eq("id", id)
      .maybeSingle();
    if (!data) return fail("Payment unavailable.", 404);
    const { error } = await db.rpc("review_billing_transfer", {
      p_id: id,
      p_reviewer: user.id,
      p_approve: action === "approve",
      p_note: note,
      p_limits: PLAN_LIMITS[data.plan],
    });
    if(!error)billingNotice(data.shop_id,data.plan,action==="approve"?"approved":"rejected","review-"+id)
    if (error?.code === "P0001") return fail(error.message, 409);
    return error ? dbError(error) : json({ ok: true });
  }
  if (action !== (admin ? "manual" : "submit")) return fail("Invalid action.");
  const plan = val("plan"),
    reference = val("reference");
  if (!Object.hasOwn(PLAN_LIMITS, plan) || !reference || reference.length > 100)
    return fail("Choose a plan and enter the payment reference.");
  const payment = {
    shop_id: shop || val("shop"),
    plan,
    amount: PLAN_LIMITS[plan].monthly_price,
    reference,
    submitted_by: user.id,
    method: admin && val("method") === "cash" ? "cash" : "bank_transfer",
  };
  if (Number(val("amount")) !== payment.amount)
    return fail("The plan price changed. Refresh before proceeding.");
  if (!admin) {
    const { data: bank, error } = await db
      .from("billing_bank")
      .select("*")
      .eq("id", 1)
      .eq("enabled", true)
      .maybeSingle();
    if (error) return dbError(error);
    if (!bank || bank.revision !== val("revision"))
      return fail(
        "Bank details changed. Contact support if you have already transferred.",
      );
    payment.bank_snapshot = bank;
    const file = form.get("slip");
    if (!file?.size || file.size > 2097152)
      return fail("Choose a slip up to 2 MB.");
    const bytes = Buffer.from(await file.arrayBuffer());
    const mime =
      bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
        ? "image/png"
        : bytes.subarray(0, 3).toString("hex") === "ffd8ff"
          ? "image/jpeg"
          : bytes.subarray(0, 5).toString() === "%PDF-"
            ? "application/pdf"
            : null;
    if (!mime || mime !== file.type)
      return fail("Upload a JPG, PNG or PDF slip.");
    payment.mime = mime;
    payment.slip = bytes.toString("base64");
  }
  const { data:receipt,error } = await db.from("billing_transfers").insert(payment).select("id").single();
  if(!error)billingNotice(payment.shop_id,plan,admin?"recorded":"submitted","billing-"+receipt.id)
  return error ? dbError(error) : json({ ok: true });
}
async function request(req) {
  try {
    return await handle(req);
  } catch {
    return fail(
      "Unable to process the request. Refresh and check payment history.",
      500,
    );
  }
}
export { request as GET, request as POST };
