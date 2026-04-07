import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { format } from "date-fns";

function generateQuoteNumber() {
  const now = new Date();
  return `QT-${format(now, "yyMM")}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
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
      issue_date, valid_until, notes, terms, tax_rate, discount_amount, items = [],
    } = body;

    const quotation_number = generateQuoteNumber();
    const { subtotal, tax_amount, total } = calcTotals(items, tax_rate, discount_amount);

    const { data: quote, error } = await admin.from("quotations").insert({
      shop_id: shopId,
      quotation_number,
      customer_id: customer_id ?? null,
      customer_name,
      customer_email: customer_email ?? null,
      customer_phone: customer_phone ?? null,
      customer_address: customer_address ?? null,
      issue_date: issue_date ?? format(new Date(), "yyyy-MM-dd"),
      valid_until: valid_until ?? null,
      notes: notes ?? null,
      terms: terms ?? null,
      tax_rate: parseFloat(tax_rate ?? 0),
      discount_amount: parseFloat(discount_amount ?? 0),
      subtotal, tax_amount, total,
    }).select().single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    if (items.length > 0) {
      const rows = items.map((item, idx) => ({
        quotation_id: quote.id,
        product_id: item.product_id ?? null,
        name: item.name,
        description: item.description ?? null,
        quantity: parseFloat(item.quantity),
        unit_price: parseFloat(item.unit_price),
        discount_pct: parseFloat(item.discount_pct ?? 0),
        line_total: parseFloat(item.quantity) * parseFloat(item.unit_price) * (1 - (parseFloat(item.discount_pct ?? 0) / 100)),
        sort_order: idx,
      }));
      await admin.from("quotation_items").insert(rows);
    }

    const { data: full } = await admin.from("quotations")
      .select("*, quotation_items(*)")
      .eq("id", quote.id)
      .single();

    return NextResponse.json({ quotation: full }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
