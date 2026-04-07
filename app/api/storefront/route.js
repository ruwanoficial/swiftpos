import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { format } from "date-fns";
import { createNotification } from "@/lib/notifications";

function generateOrderNumber() {
  return `SF-${format(new Date(), "yyMMdd")}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
}

export async function POST(request) {
  try {
    const admin = createAdminClient();
    const body = await request.json();
    const {
      shop_id, customer_name, customer_phone, customer_email,
      customer_address, delivery_method, delivery_notes,
      items, subtotal, delivery_fee, tax_amount, total, notes,
    } = body;

    if (!shop_id || !customer_name || !customer_phone || !items?.length) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const order_number = generateOrderNumber();

    const { data, error } = await admin.from("storefront_orders").insert({
      shop_id,
      order_number,
      customer_name,
      customer_phone,
      customer_email: customer_email ?? null,
      customer_address: customer_address ?? null,
      delivery_method: delivery_method ?? "pickup",
      delivery_notes: delivery_notes ?? null,
      items,
      subtotal: parseFloat(subtotal ?? 0),
      delivery_fee: parseFloat(delivery_fee ?? 0),
      tax_amount: parseFloat(tax_amount ?? 0),
      total: parseFloat(total ?? 0),
      notes: notes ?? null,
      status: "pending",
    }).select().single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Fire notification for the shop owner
    const fmt = (v) => `Rs. ${Number(v).toLocaleString("en-LK", { minimumFractionDigits: 2 })}`;
    await createNotification(shop_id, {
      type: "storefront_order",
      title: `New online order ${data.order_number}`,
      body: `${customer_name} — ${fmt(total)}`,
      link: "/storefront-admin",
    });

    return NextResponse.json({ order: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
