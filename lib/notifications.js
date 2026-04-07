// Server-side helper to create notifications via admin client
import { createAdminClient } from "@/lib/supabase/admin";

export async function createNotification(shopId, { type, title, body = null, link = null }) {
  try {
    const admin = createAdminClient();
    await admin.from("notifications").insert({ shop_id: shopId, type, title, body, link });
  } catch (err) {
    console.error("createNotification error:", err.message);
  }
}

// Auto-check and create low-stock notifications (call after inventory changes)
export async function checkLowStock(shopId) {
  try {
    const admin = createAdminClient();
    const { data: items } = await admin
      .from("products")
      .select("id, name, stock_quantity, low_stock_threshold")
      .eq("shop_id", shopId)
      .eq("track_stock", true)
      .eq("is_active", true)
      .lt("stock_quantity", 5);

    if (!items?.length) return;

    // Only notify for items we haven't notified about recently (last 24h)
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: recent } = await admin
      .from("notifications")
      .select("body")
      .eq("shop_id", shopId)
      .eq("type", "low_stock")
      .gte("created_at", yesterday);

    const alreadyNotified = new Set((recent ?? []).map(n => n.body));

    for (const item of items) {
      if (alreadyNotified.has(item.name)) continue;
      const qty = item.stock_quantity;
      await createNotification(shopId, {
        type: "low_stock",
        title: qty === 0 ? `${item.name} is out of stock` : `Low stock: ${item.name}`,
        body: item.name,
        link: "/inventory",
      });
    }
  } catch (err) {
    console.error("checkLowStock error:", err.message);
  }
}
