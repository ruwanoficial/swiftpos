"use server";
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
  prepay: z.boolean().default(false),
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
    const buyer = data.prepay ? await currentBuyer(shopId) : null;
    if (data.prepay) {
      if (!buyer)
        return { error: "Sign in again to continue. Your cart is saved." };
      const { error: missing } = await db
        .from("storefront_orders")
        .select("buyer_id,tracking_number")
        .limit(0);
      if (missing)
        return {
          error:
            "Bank transfer checkout is not configured yet. Please contact the shop.",
        };
    }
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
