import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST(req, { params }) {
  const supabase = await createClient();
  const admin = createAdminClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const { items } = await req.json();

  if (!items?.length) return NextResponse.json({ error: "No items provided" }, { status: 400 });

  let allReceived = true;
  let anyReceived = false;

  for (const item of items) {
    const newQtyReceived = Number(item.quantity_received) || 0;
    const prevQtyReceived = Number(item.quantity_previously_received) || 0;
    const delta = newQtyReceived - prevQtyReceived;

    // Update the PO item received quantity
    await admin.from("purchase_order_items")
      .update({ quantity_received: newQtyReceived })
      .eq("id", item.id);

    // If there's a product and new stock was received, update stock + log it
    if (item.product_id && delta > 0) {
      anyReceived = true;

      // Get current stock
      const { data: product } = await admin.from("products")
        .select("stock_quantity")
        .eq("id", item.product_id)
        .single();

      const before = product?.stock_quantity ?? 0;
      const after = before + delta;

      await admin.from("products")
        .update({ stock_quantity: after })
        .eq("id", item.product_id);

      await admin.from("inventory_logs").insert({
        shop_id: profile.shop_id,
        product_id: item.product_id,
        movement_type: "purchase",
        quantity: delta,
        quantity_before: before,
        quantity_after: after,
        notes: `Received via PO ${params.id}`,
        reference_type: "purchase_order",
        reference_id: params.id,
        created_by: user.id,
      });
    }

    if (newQtyReceived < item.quantity_ordered) allReceived = false;
  }

  // Update PO status
  const newStatus = allReceived ? "received" : anyReceived ? "partial" : undefined;
  if (newStatus) {
    const update = {
      status: newStatus,
      updated_at: new Date().toISOString(),
    };
    if (newStatus === "received") update.received_date = new Date().toISOString().split("T")[0];

    await admin.from("purchase_orders").update(update).eq("id", params.id);
  }

  return NextResponse.json({ ok: true, status: newStatus });
}
