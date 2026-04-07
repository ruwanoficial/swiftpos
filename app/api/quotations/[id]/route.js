import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { format } from "date-fns";

function calcTotals(items, taxRate, discountAmount) {
  const subtotal = items.reduce((s, i) => {
    const disc = 1 - (parseFloat(i.discount_pct ?? 0) / 100);
    return s + parseFloat(i.quantity) * parseFloat(i.unit_price) * disc;
  }, 0);
  const afterDiscount = subtotal - parseFloat(discountAmount ?? 0);
  const taxAmount = (afterDiscount * parseFloat(taxRate ?? 0)) / 100;
  const total = afterDiscount + taxAmount;
  return { subtotal: +subtotal.toFixed(2), tax_amount: +taxAmount.toFixed(2), total: +total.toFixed(2) };
}

function generateInvNumber() {
  const now = new Date();
  return `INV-${format(now, "yyMM")}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
}

export async function PATCH(request, { params }) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
    const shopId = profile.shop_id;

    const body = await request.json();
    const { items, tax_rate, discount_amount, action, ...rest } = body;

    // Handle status actions
    if (action === "convert_to_invoice") {
      const { data: quote } = await admin.from("quotations")
        .select("*, quotation_items(*)")
        .eq("id", params.id)
        .eq("shop_id", shopId)
        .single();

      const invoice_number = generateInvNumber();
      const { data: invoice, error: invErr } = await admin.from("invoices").insert({
        shop_id: shopId,
        invoice_number,
        quotation_id: quote.id,
        customer_id: quote.customer_id,
        customer_name: quote.customer_name,
        customer_email: quote.customer_email,
        customer_phone: quote.customer_phone,
        customer_address: quote.customer_address,
        issue_date: format(new Date(), "yyyy-MM-dd"),
        notes: quote.notes,
        terms: quote.terms,
        tax_rate: quote.tax_rate,
        discount_amount: quote.discount_amount,
        subtotal: quote.subtotal,
        tax_amount: quote.tax_amount,
        total: quote.total,
        amount_due: quote.total,
        created_by: user.id,
      }).select().single();

      if (invErr) return NextResponse.json({ error: invErr.message }, { status: 500 });

      // Copy items
      if (quote.quotation_items?.length) {
        await admin.from("invoice_items").insert(
          quote.quotation_items.map(i => ({
            invoice_id: invoice.id,
            product_id: i.product_id,
            name: i.name,
            description: i.description,
            quantity: i.quantity,
            unit_price: i.unit_price,
            discount_pct: i.discount_pct,
            line_total: i.line_total,
            sort_order: i.sort_order,
          }))
        );
      }

      // Mark quote as converted
      await admin.from("quotations").update({
        status: "converted",
        converted_to_invoice_id: invoice.id,
      }).eq("id", params.id);

      return NextResponse.json({ invoice });
    }

    // Regular update
    const updates = { ...rest };
    if (tax_rate !== undefined) updates.tax_rate = parseFloat(tax_rate);
    if (discount_amount !== undefined) updates.discount_amount = parseFloat(discount_amount);

    // Recalculate totals if items provided
    if (items !== undefined) {
      const tr = tax_rate ?? rest.tax_rate ?? 0;
      const da = discount_amount ?? rest.discount_amount ?? 0;
      const { subtotal, tax_amount, total } = calcTotals(items, tr, da);
      Object.assign(updates, { subtotal, tax_amount, total });

      // Replace items
      await admin.from("quotation_items").delete().eq("quotation_id", params.id);
      if (items.length > 0) {
        await admin.from("quotation_items").insert(
          items.map((item, idx) => ({
            quotation_id: params.id,
            product_id: item.product_id ?? null,
            name: item.name,
            description: item.description ?? null,
            quantity: parseFloat(item.quantity),
            unit_price: parseFloat(item.unit_price),
            discount_pct: parseFloat(item.discount_pct ?? 0),
            line_total: parseFloat(item.quantity) * parseFloat(item.unit_price) * (1 - parseFloat(item.discount_pct ?? 0) / 100),
            sort_order: idx,
          }))
        );
      }
    } else if (tax_rate !== undefined || discount_amount !== undefined) {
      // Recalculate without changing items
      const { data: existing } = await admin.from("quotation_items").select("*").eq("quotation_id", params.id);
      const { subtotal, tax_amount, total } = calcTotals(existing ?? [], updates.tax_rate ?? 0, updates.discount_amount ?? 0);
      Object.assign(updates, { subtotal, tax_amount, total });
    }

    const { data, error } = await admin.from("quotations")
      .update(updates)
      .eq("id", params.id)
      .eq("shop_id", shopId)
      .select("*, quotation_items(*)")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ quotation: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
    const shopId = profile.shop_id;

    const { error } = await admin.from("quotations").delete().eq("id", params.id).eq("shop_id", shopId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
