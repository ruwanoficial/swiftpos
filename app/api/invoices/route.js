import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { format, addDays } from "date-fns";

function generateInvNumber() {
  const now = new Date();
  return `INV-${format(now, "yyMM")}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
}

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

export async function POST(request) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
    const shopId = profile.shop_id;

    const body = await request.json();
    const {
      customer_id, customer_name, customer_email, customer_phone, customer_address,
      issue_date, due_date, notes, terms, tax_rate, discount_amount, items = [],
      quotation_id, order_id, due_days,
    } = body;

    if(order_id){
      const {data:order}=await supabase.from("orders").select("id").eq("shop_id",shopId).eq("id",order_id).maybeSingle()
      if(!order)return NextResponse.json({error:"Order unavailable at this location"},{status:404})
    }
    const invoice_number = generateInvNumber();
    const { subtotal, tax_amount, total } = calcTotals(items, tax_rate, discount_amount);
    const issueDate = issue_date ?? format(new Date(), "yyyy-MM-dd");
    const dueDate = due_date ?? (due_days ? format(addDays(new Date(issueDate), parseInt(due_days)), "yyyy-MM-dd") : null);

    const { data: invoice, error } = await admin.from("invoices").insert({
      shop_id: shopId,
      user_id: user.id,
      invoice_number,
      quotation_id: quotation_id ?? null,
      order_id: order_id ?? null,
      customer_id: customer_id ?? null,
      customer_name,
      customer_email: customer_email ?? null,
      customer_phone: customer_phone ?? null,
      customer_address: customer_address ?? null,
      issue_date: issueDate,
      due_date: dueDate,
      notes: notes ?? null,
      terms: terms ?? "Payment is due within the specified period.",
      tax_rate: parseFloat(tax_rate ?? 0),
      discount_amount: parseFloat(discount_amount ?? 0),
      subtotal, tax_amount, total,
      amount_paid: 0,
    }).select().single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    if (items.length > 0) {
      await admin.from("invoice_items").insert(
        items.map((item, idx) => ({
          invoice_id: invoice.id,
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

    const { data: full } = await admin.from("invoices").select("*, invoice_items(*)").eq("id", invoice.id).single();
    return NextResponse.json({ invoice: full }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
