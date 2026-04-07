import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase
      .from("users").select("shop_id, id").eq("id", user.id).single();

    const { productId, variantId, quantityChange, reason, notes } = await request.json();

    if (!productId || quantityChange === undefined || quantityChange === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (variantId) {
      // Adjust variant stock
      const { data: variant } = await admin
        .from("product_variants").select("stock_quantity, product_id")
        .eq("id", variantId).single();

      if (!variant) return NextResponse.json({ error: "Variant not found" }, { status: 404 });

      const newQty = Math.max(0, (variant.stock_quantity ?? 0) + quantityChange);

      await admin.from("product_variants")
        .update({ stock_quantity: newQty })
        .eq("id", variantId);

      await admin.from("inventory_logs").insert({
        shop_id: profile.shop_id,
        product_id: productId,
        variant_id: variantId,
        user_id: user.id,
        movement_type: mapReason(reason),
        quantity: quantityChange,
        quantity_before: variant.stock_quantity ?? 0,
        quantity_after: newQty,
        notes: notes || null,
        reference_type: "adjustment",
      });

      return NextResponse.json({ ok: true, newQty });
    } else {
      // Adjust product stock
      const { data: product } = await admin
        .from("products").select("stock_quantity")
        .eq("id", productId).eq("shop_id", profile.shop_id).single();

      if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

      const newQty = Math.max(0, (product.stock_quantity ?? 0) + quantityChange);

      await admin.from("products")
        .update({ stock_quantity: newQty, updated_at: new Date().toISOString() })
        .eq("id", productId);

      await admin.from("inventory_logs").insert({
        shop_id: profile.shop_id,
        product_id: productId,
        variant_id: null,
        user_id: user.id,
        movement_type: mapReason(reason),
        quantity: quantityChange,
        quantity_before: product.stock_quantity ?? 0,
        quantity_after: newQty,
        notes: notes || null,
        reference_type: "adjustment",
      });

      return NextResponse.json({ ok: true, newQty });
    }
  } catch (err) {
    console.error("Adjust stock error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

function mapReason(reason) {
  const map = {
    purchase: "purchase",
    damage:   "damage",
    return:   "return",
    transfer: "transfer",
  };
  return map[reason] ?? "adjustment";
}
