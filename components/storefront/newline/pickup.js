"use server";
import {shopNotice} from "@/lib/email/events"
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { currentBuyer } from "./buyer";
import { publicCatalog } from "./server";
import { eligible, slots, active } from "./market.mjs";
import { z } from "zod";
const fail = {
  error:
    "Unable to update pickup. Check availability, packing settings and pickup setup.",
};
const uuid = z.string().uuid();
export async function buyerPickup(shopId, action = "list", body = {}) {
  if (!uuid.safeParse(shopId).success) return fail;
  const user = await currentBuyer(shopId);
  if (!user) return { error: "Sign in again to manage pickup requests." };
  const db = createAdminClient();
  const { data: s } = await db
    .from("shops")
    .select(
      "id,theme_settings,storefront_show_prices,storefront_enabled,storefront_theme",
    )
    .eq("id", shopId)
    .single();
  const f = s?.theme_settings?.freshmart || {};
  if (
    !s?.storefront_enabled ||
    s.storefront_theme !== "newline" ||
    s.theme_settings?.template !== "freshmart" ||
    !f.pickup
  )
    return fail;
  if (action === "list") {
    await db.rpc("market_expire",{p_shop:shopId});
    const { data, error } = await db
      .from("market_pickups")
      .select("id,status,slot,expires,items")
      .eq("shop_id", shopId)
      .eq("buyer", user.id)
      .order("created_at", { ascending: false })
      .limit(20);
    return error ? fail : { rows: data };
  }
  if (action === "cancel" && uuid.safeParse(body.id).success) {
    const { data } = await db
      .from("market_pickups")
      .select("status")
      .eq("shop_id", shopId)
      .eq("buyer", user.id)
      .eq("id", body.id)
      .single();
    if (!data || data.status !== "requested") return fail;
    const { error } = await db.rpc("market_move", {
      p_shop: shopId,
      p_id: body.id,
      p_action: "withdraw",
    });
    if(!error)shopNotice(shopId,"pickup",body.id)
    return error ? fail : { ok: true };
  }
  const parsed = z
    .object({
      customer: z.string().trim().min(1).max(100),
      phone: z
        .string()
        .trim()
        .regex(/^\+?[0-9]{7,15}$/),
      note: z.string().max(500),
      slot: z.string(),
      id: uuid,
      items: z
        .array(
          z.object({
            id: uuid,
            qty: z.number().int().min(1).max(999),
            price: z.number().nonnegative(),
          }),
        )
        .min(1)
        .max(100),
    })
    .safeParse(body);
  if (!parsed.success || !slots(f).includes(body.slot))
    return { error: "Check your phone, quantities and pickup time." };
  const { list, prices, expiredTrial, subscription } = await publicCatalog(s);
  if (!prices || expiredTrial || subscription.error) return fail;
  const items = [],
    seen = new Set();
  let total = 0;
  for (const row of parsed.data.items) {
    const p = list.find((p) =>
      p.variants.length
        ? p.variants.some((v) => v.id === row.id)
        : p.id === row.id,
    );
    const v = p?.variants.find((v) => v.id === row.id) || p;
    if (
      !p ||
      !eligible(f, p) ||
      v.max < row.qty ||
      row.price !== v.price ||
      seen.has(row.id)
    )
      return {
        error: "Stock, pricing or eligibility changed. Refresh your list.",
      };
    seen.add(row.id);
    items.push({
      ...row,
      productId: p.id,
      variantId: p === v ? null : v.id,
      name: p.name,
      variantName: p === v ? null : v.name,
      tracked: p.tracked,
    });
    total += v.price * row.qty;
  }
  if (total < (f.minimum || 0)) return { error: "Below the pickup minimum." };
  const { error } = await db.rpc("market_move", {
    p_shop: shopId,
    p_id: body.id,
    p_action: "request",
    p_data: { ...parsed.data, buyer: user.id, items },
  });
  if(!error)shopNotice(shopId,"pickup",body.id)
  return error
    ? {
        error: error.message.includes("Slot full")
          ? "That slot is full. Choose another time."
          : error.message.includes("Active request")
            ? "You already have an active pickup."
            : fail.error,
      }
    : { ok: true };
}
export async function staffPickup(action = "list", id, packed = []) {
  const auth = await createClient(),
    {
      data: { user },
    } = await auth.auth.getUser();
  if (!user) return fail;
  const db = createAdminClient();
  const { data: u } = await db
    .from("users")
    .select("shop_id,role")
    .eq("id", user.id)
    .eq("is_active", true)
    .single();
  if (!u?.shop_id) return fail;
  if (action === "load" && uuid.safeParse(id).success) {
    const { data } = await db
      .from("market_pickups")
      .select("items,id,expires")
      .eq("shop_id", u.shop_id)
      .eq("id", id)
      .eq("status", "ready")
      .single();
    return data && Date.parse(data.expires) > Date.now()
      ? { ...data, shopId: u.shop_id }
      : fail;
  }
  if (!["owner", "manager"].includes(u.role)) return fail;
  if (action === "list") {
    await db.rpc("market_expire",{p_shop:u.shop_id});
    const { data, error } = await db
      .from("market_pickups")
      .select("*")
      .eq("shop_id", u.shop_id)
      .in("status", active)
      .order("slot");
    return error ? fail : { rows: data };
  }
  if (
    !uuid.safeParse(id).success ||
    !["accepted", "preparing", "ready", "cancelled"].includes(action) ||
    !z.array(uuid).max(100).safeParse(packed).success
  )
    return fail;
  const { error } = await db.rpc("market_move", {
    p_shop: u.shop_id,
    p_id: id,
    p_action: action,
    p_data: { packed },
  });
  if(!error)shopNotice(u.shop_id,"pickup",id)
  return error ? fail : { ok: true };
}
