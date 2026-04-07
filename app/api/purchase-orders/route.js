import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

function generatePONumber() {
  const date = new Date();
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `PO-${yy}${mm}-${rand}`;
}

export async function POST(req) {
  const supabase = await createClient();
  const admin = createAdminClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const { supplierId, orderDate, expectedDate, notes, items, subtotal, total } = await req.json();

  if (!items?.length) return NextResponse.json({ error: "At least one item required" }, { status: 400 });

  // Create the PO
  const { data: po, error: poError } = await admin.from("purchase_orders").insert({
    shop_id: profile.shop_id,
    supplier_id: supplierId || null,
    po_number: generatePONumber(),
    status: "draft",
    order_date: orderDate || new Date().toISOString().split("T")[0],
    expected_date: expectedDate || null,
    notes: notes?.trim() || null,
    subtotal: subtotal ?? 0,
    total: total ?? 0,
    created_by: user.id,
  }).select().single();

  if (poError) return NextResponse.json({ error: poError.message }, { status: 500 });

  // Insert items
  const { error: itemsError } = await admin.from("purchase_order_items").insert(
    items.map(item => ({
      po_id: po.id,
      shop_id: profile.shop_id,
      product_id: item.product_id || null,
      product_name: item.product_name,
      sku: item.sku || null,
      quantity_ordered: item.quantity_ordered,
      quantity_received: 0,
      unit_cost: item.unit_cost,
      total_cost: item.total_cost,
    }))
  );

  if (itemsError) {
    await admin.from("purchase_orders").delete().eq("id", po.id);
    return NextResponse.json({ error: itemsError.message }, { status: 500 });
  }

  return NextResponse.json(po, { status: 201 });
}
