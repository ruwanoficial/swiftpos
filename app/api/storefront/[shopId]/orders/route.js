import {shopNotice} from "@/lib/email/events"
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/send";
import { orderConfirmationEmail } from "@/lib/email/templates/order-confirmation";

export async function POST(request, { params }) {
  try {
    const { shopId } = await params;
    const admin = createAdminClient();
    const body = await request.json();
    const { items, customer, deliveryMethod, paymentMethod = "cod", subtotal, couponCode } = body;

    if (!items?.length) {
      return NextResponse.json({ error: "No items in order" }, { status: 400 });
    }

    // Verify shop + get settings
    const { data: shop } = await admin
      .from("shops")
      .select("id, name, storefront_enabled, storefront_delivery_fee, storefront_min_order, payhere_enabled, whatsapp, phone")
      .eq("id", shopId)
      .single();

    if (!shop?.storefront_enabled) {
      return NextResponse.json({ error: "Storefront not enabled" }, { status: 403 });
    }

    // Validate min order
    if (shop.storefront_min_order > 0 && subtotal < shop.storefront_min_order) {
      return NextResponse.json({ error: `Minimum order is Rs. ${shop.storefront_min_order}` }, { status: 400 });
    }

    // Calculate delivery fee
    const deliveryFee = deliveryMethod === "delivery" ? Number(shop.storefront_delivery_fee ?? 0) : 0;
    const total = Number(subtotal) + deliveryFee;

    // Generate order number
    const { data: orderNumber } = await admin.rpc("generate_document_number", {
      p_shop_id: shopId,
      p_type: "order",
    });

    // Build JSONB items snapshot (for mobile app + receipts without joining)
    const itemsSnapshot = items.map(i => ({
      product_id:   i.productId,
      variant_id:   i.variantId ?? null,
      product_name: i.name,
      variant_name: i.variantName ?? null,
      quantity:     i.quantity,
      unit_price:   i.price,
      total:        i.price * i.quantity,
      image_url:    i.image ?? null,
    }));

    const { data: order, error } = await admin
      .from("storefront_orders")
      .insert({
        shop_id:          shopId,
        order_number:     orderNumber,
        status:           "pending",
        payment_method:   paymentMethod,
        payment_status:   paymentMethod === "cod" ? "pending" : "pending",
        customer_name:    customer.name,
        customer_email:   customer.email || null,
        customer_phone:   customer.phone,
        customer_address: deliveryMethod === "delivery"
          ? [customer.address, customer.city].filter(Boolean).join(", ")
          : null,
        delivery_method:  deliveryMethod,
        delivery_notes:   customer.notes || null,
        notes:            customer.notes || null,
        items:            itemsSnapshot,       // JSONB snapshot
        subtotal:         Number(subtotal),
        delivery_fee:     deliveryFee,
        tax_amount:       0,
        total,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    // Insert to storefront_order_items table (for detailed reporting)
    const orderItems = items.map(i => ({
      storefront_order_id: order.id,
      shop_id:             shopId,
      product_id:          i.productId,
      variant_id:          i.variantId ?? null,
      product_name:        i.name,
      variant_name:        i.variantName ?? null,
      quantity:            i.quantity,
      unit_price:          i.price,
      total:               i.price * i.quantity,
    }));

    await admin.from("storefront_order_items").insert(orderItems).maybeSingle();

    // Send confirmation email (fire-and-forget)
    shopNotice(shopId,"new",orderNumber)
    if (customer.email) {
      await sendEmail({
        to: customer.email,
        subject: `Order #${orderNumber} confirmed — ${shop.name}`,
        html: orderConfirmationEmail({
          shopName:      shop.name,
          orderNumber,
          customerName:  customer.name,
          items:         itemsSnapshot,
          subtotal:      Number(subtotal),
          deliveryFee,
          total,
          deliveryMethod,
          address:       deliveryMethod === "delivery"
            ? [customer.address, customer.city].filter(Boolean).join(", ")
            : null,
          paymentMethod,
        }),
      }).catch(err => console.error("[email] order confirmation failed:", err.message));
    }

    return NextResponse.json({ order });
  } catch (err) {
    console.error("[storefront/orders] POST error:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
