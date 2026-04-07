import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request, { params }) {
  try {
    const { id: orderId } = await params;
    const supabase = await createClient();
    const admin = createAdminClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase
      .from("users").select("shop_id, id").eq("id", user.id).single();

    // Verify order belongs to this shop
    const { data: order } = await admin
      .from("orders").select("id, status, shop_id, total")
      .eq("id", orderId).eq("shop_id", profile.shop_id).single();

    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    if (order.status === "refunded") return NextResponse.json({ error: "Order already refunded" }, { status: 400 });

    const { items, reason, restock } = await request.json();
    // items: [{orderItemId, productId, variantId, quantity, unitPrice}]

    if (!items?.length) return NextResponse.json({ error: "No items selected" }, { status: 400 });

    const refundTotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);

    // Fetch original items to validate quantities
    const { data: origItems } = await admin
      .from("order_items").select("id, quantity, total, unit_price, product_id, variant_id")
      .in("id", items.map(i => i.orderItemId));

    // Validate each item quantity doesn't exceed original
    for (const refItem of items) {
      const orig = origItems?.find(o => o.id === refItem.orderItemId);
      if (!orig) return NextResponse.json({ error: `Item not found: ${refItem.orderItemId}` }, { status: 400 });
      if (refItem.quantity > orig.quantity) {
        return NextResponse.json({ error: `Refund quantity exceeds original (${orig.quantity})` }, { status: 400 });
      }
    }

    // Restock products if requested
    if (restock) {
      for (const refItem of items) {
        const orig = origItems?.find(o => o.id === refItem.orderItemId);
        const productId = orig?.product_id;
        const variantId = orig?.variant_id;

        if (variantId) {
          const { data: variant } = await admin.from("product_variants").select("stock_quantity").eq("id", variantId).single();
          if (variant) {
            await admin.from("product_variants")
              .update({ stock_quantity: (variant.stock_quantity ?? 0) + refItem.quantity })
              .eq("id", variantId);
          }
        } else if (productId) {
          const { data: product } = await admin.from("products").select("stock_quantity, track_stock").eq("id", productId).single();
          if (product?.track_stock) {
            await admin.from("products")
              .update({ stock_quantity: (product.stock_quantity ?? 0) + refItem.quantity })
              .eq("id", productId);
          }
        }
      }
    }

    // Determine if partial or full refund
    const isPartial = refundTotal < Number(order.total) - 0.01;
    const newStatus = isPartial ? "partially_refunded" : "refunded";

    // Update order status
    await admin.from("orders").update({
      status: newStatus,
      refund_amount: refundTotal,
      refund_reason: reason ?? null,
      refunded_at: new Date().toISOString(),
    }).eq("id", orderId);

    return NextResponse.json({ ok: true, status: newStatus, refundTotal });
  } catch (err) {
    console.error("Refund error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
