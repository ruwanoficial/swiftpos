"use server";
import {shopNotice} from "@/lib/email/events"
import { currentBuyer } from "./buyer";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
const id = z.string().uuid();
const contact = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d ]{7,20}$/)
    .refine((v) => v.replace(/\D/g, "").length >= 7),
  message: z.string().trim().max(800),
});
const order = contact.extend({
  address: z.string().trim().min(5).max(250),
  city: z.string().trim().min(1).max(80),
  postal: z.string().max(12),
  agreed: z.literal("on"),
  key: id,
  total: z.number().finite().nonnegative(),
  items: z
    .array(
      z.object({
        id,
        variant: id.nullable(),
        qty: z.number().int().min(1).max(999),
        price: z.number().nonnegative(),
      }),
    )
    .min(1)
    .max(100),
});
export async function submit(shopId, kind, body) {
  const checkout = kind === "checkout";
  const result = (
    checkout
      ? order
      : contact.extend({ company: z.string().trim().max(100).optional() })
  ).safeParse(body);
  if (!id.safeParse(shopId).success || !result.success)
    return { error: "Check the required fields and phone number." };
  const db = createAdminClient(),
    data = result.data;
  if (checkout) {
    const buyer = await currentBuyer(shopId);
    if (!buyer)
      return { error: "Sign in again to continue. Your cart is saved." };
    const { error: missing } = await db
      .from("storefront_orders")
      .select("buyer_id,tracking_number,slip_received_at")
      .limit(0);
    if (missing)
      return {
        error:
          "Bank transfer checkout is not configured yet. Please contact the shop.",
      };
    const { data: config } = await db
      .from("shops")
      .select("theme_settings")
      .eq("id", shopId)
      .single();
    if (["freshmart","carepoint"].includes(config?.theme_settings?.template)) return {error:"Online checkout is unavailable for this store."};
    const bank = config?.theme_settings?.newline;
    if (
      ![bank?.bankName, bank?.accountName, bank?.accountNumber].every((v) =>
        v?.trim(),
      )
    )
      return {
        error:
          "Please call the shop to arrange payment. Bank details are not set up yet.",
      };
    const { data: number, error } = await db.rpc("newline_checkout", {
      p_shop: shopId,
      p_key: data.key,
      p_items: data.items,
      p_total: data.total,
      p_customer: {
        buyer_id: buyer?.id,
        email: buyer?.email,
        name: data.name,
        phone: data.phone,
        message: data.message,
        address: [data.address, data.city, data.postal]
          .filter(Boolean)
          .join(", "),
      },
    });
    if (error) {
      console.error("Newline checkout", error.code);
      return {
        error:
          error.code === "P0001"
            ? error.message + ". Refresh your cart and try again."
            : "Order could not be confirmed. Contact the shop before retrying.",
      };
    }
    shopNotice(shopId,"new",number)
    return { number };
  }
  if (
    !["business", "repairs", "contact"].includes(kind) ||
    !data.message ||
    (kind === "business" && !data.company)
  )
    return { error: "Complete your enquiry." };
  const { data: shop } = await db
    .from("shops")
    .select("theme_settings")
    .eq("id", shopId)
    .eq("storefront_enabled", true)
    .eq("storefront_theme", "newline")
    .single();
  if (
    !shop ||
    shop.theme_settings?.[kind]?.enabled === false ||
    shop.theme_settings?.newline?.[kind] === false
  )
    return { error: "Service unavailable." };
  const { data: entry, error } = await db
    .from("storefront_enquiries")
    .insert({ ...data, shop_id: shopId, kind })
    .select("id")
    .single();
  if(!error)shopNotice(shopId,"enquiry",entry.id)
  return error
    ? { error: "Unable to save your message. Please call the shop." }
    : { number: entry.id.slice(0, 8) };
}

export async function revision(shopId) {
  if (!id.safeParse(shopId).success) return null;
  const { data, error } = await createAdminClient()
    .from("newline_revisions")
    .select("version")
    .eq("shop_id", shopId)
    .maybeSingle();
  if (error) throw new Error("Store refresh unavailable");
  return data?.version ?? null;
}

export async function submitSlip(shopId, number, form) {
  if (!id.safeParse(shopId).success || typeof number !== "string" || !number)
    return { error: "Invalid order." };
  const user = await currentBuyer(shopId);
  if (!user)
    return {
      error: "Sign in again and open My account to submit your receipt.",
    };
  const db = createAdminClient();
  const { data: order } = await db
    .from("storefront_orders")
    .select("id")
    .eq("shop_id", shopId)
    .eq("buyer_id", user.id)
    .eq("order_number", number)
    .eq("status", "pending")
    .eq("payment_status", "pending")
    .eq("payment_method", "bank_transfer")
    .single();
  if (!order) return { error: "Refresh My account to check your order." };
  const fail = (error) => ({ error });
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
  const { error } = await db
    .from("storefront_payment_slips")
    .insert({
      order_id: order.id,
      shop_id: shopId,
      mime,
      slip: bytes.toString("base64"),
    });
  if (error && error.code !== "23505")
    return {
      error:
        "Could not submit your receipt. Check My account or call the shop.",
    };
  if(!error)shopNotice(shopId,"slip",number)
  return { ok: true };
}
