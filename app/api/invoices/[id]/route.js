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

export async function PATCH(request, { params }) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
    const shopId = profile.shop_id;
    const {id:recordId}=await params;
    const {data:visible}=await supabase.from("invoices").select("id").eq("id",recordId).eq("shop_id",shopId).maybeSingle();
    if(!visible)return NextResponse.json({error:"Record not available at this location"},{status:404});

    const body = await request.json();
    const { items, tax_rate, discount_amount, action, amount_paid, payment_method, paid_date, ...rest } = body;

    const updates = { ...rest };

    // Action: mark paid / partial
    if (action === "mark_paid") {
      const { data: inv } = await admin.from("invoices").select("total").eq("id", recordId).single();
      const paid = parseFloat(amount_paid ?? inv?.total ?? 0);
      const amountDue = Math.max(0, (inv?.total ?? 0) - paid);
      updates.amount_paid = paid;
      updates.status = amountDue <= 0 ? "paid" : "sent";
      updates.paid_date = paid_date ?? format(new Date(), "yyyy-MM-dd");
      if (payment_method) updates.payment_method = payment_method;
    }

    if (tax_rate !== undefined) updates.tax_rate = parseFloat(tax_rate);
    if (discount_amount !== undefined) updates.discount_amount = parseFloat(discount_amount);

    if (items !== undefined) {
      const tr = tax_rate ?? 0;
      const da = discount_amount ?? 0;
      const { subtotal, tax_amount, total } = calcTotals(items, tr, da);
      Object.assign(updates, { subtotal, tax_amount, total });

      await admin.from("invoice_items").delete().eq("invoice_id", recordId);
      if (items.length > 0) {
        await admin.from("invoice_items").insert(
          items.map((item, idx) => ({
            invoice_id: recordId,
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
      const { data: existing } = await admin.from("invoice_items").select("*").eq("invoice_id", recordId);
      const { subtotal, tax_amount, total } = calcTotals(existing ?? [], updates.tax_rate ?? 0, updates.discount_amount ?? 0);
      Object.assign(updates, { subtotal, tax_amount, total });
    }

    const { data, error } = await admin.from("invoices")
      .update(updates)
      .eq("id", recordId)
      .eq("shop_id", shopId)
      .select("*, invoice_items(*)")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ invoice: data });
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
    const {id:recordId}=await params;
    const {data:visible}=await supabase.from("invoices").select("id").eq("id",recordId).eq("shop_id",shopId).maybeSingle();
    if(!visible)return NextResponse.json({error:"Record not available at this location"},{status:404});

    const { error } = await admin.from("invoices").delete().eq("id", recordId).eq("shop_id", shopId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
