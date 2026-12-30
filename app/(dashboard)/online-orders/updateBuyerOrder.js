"use server";
import { createClient } from "@/lib/supabase/server";
import { shopNotice } from "@/lib/email/events";
import { z } from "zod";
export async function updateBuyerOrder(shopId, id, status, payment, patch) {
  const parsed = z
    .object({
      status: z.enum([
        "confirmed",
        "preparing",
        "ready",
        "shipped",
        "delivered",
        "cancelled",
      ]),
      tracking_number: z.string().trim().min(1).max(100).optional(),
      payment_status: z.literal("paid").optional(),
    })
    .strict()
    .safeParse(patch);
  if (!parsed.success || parsed.data.status === status) return false;
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return false;
  const { data: profile } = await db
    .from("users")
    .select("id")
    .eq("id", user.id)
    .eq("shop_id", shopId)
    .eq("is_active", true)
    .in("role", ["owner", "manager"])
    .single();
  if (!profile) return false;
  const { data, error } = await db
    .from("storefront_orders")
    .update(parsed.data)
    .eq("shop_id", shopId)
    .eq("id", id)
    .eq("status", status)
    .eq("payment_status", payment)
    .not("buyer_id", "is", null)
    .select("order_number")
    .single();
  if (error || !data) return false;
  shopNotice(shopId, "status", data.order_number);
  return true;
}
