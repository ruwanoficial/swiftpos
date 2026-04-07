import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { addMonths, addWeeks, format } from "date-fns";

function generatePlanNumber() {
  const now = new Date();
  return `INST-${format(now, "yyMMdd")}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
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
      customer_id, order_id, total_amount, deposit_amount,
      installment_amount, total_installments, frequency, start_date, notes,
    } = body;

    if (!customer_id || !total_amount || !installment_amount || !total_installments || !start_date) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const planNumber = generatePlanNumber();

    // Calculate next due date (first installment after deposit)
    const startDateObj = new Date(start_date);
    const nextDueDate = frequency === "weekly"
      ? addWeeks(startDateObj, 1)
      : addMonths(startDateObj, 1);

    const { data: plan, error: planError } = await admin.from("installment_plans").insert({
      shop_id: shopId,
      customer_id,
      order_id: order_id ?? null,
      plan_number: planNumber,
      total_amount: parseFloat(total_amount),
      deposit_amount: parseFloat(deposit_amount ?? 0),
      installment_amount: parseFloat(installment_amount),
      total_installments: parseInt(total_installments),
      paid_installments: 0,
      frequency: frequency ?? "monthly",
      status: "active",
      start_date,
      next_due_date: format(nextDueDate, "yyyy-MM-dd"),
      notes: notes ?? null,
      created_by: user.id,
    }).select().single();

    if (planError) return NextResponse.json({ error: planError.message }, { status: 500 });

    // Generate installment payment schedule
    const payments = [];
    for (let i = 1; i <= parseInt(total_installments); i++) {
      const dueDate = frequency === "weekly"
        ? addWeeks(startDateObj, i)
        : addMonths(startDateObj, i);
      payments.push({
        plan_id: plan.id,
        shop_id: shopId,
        installment_number: i,
        due_date: format(dueDate, "yyyy-MM-dd"),
        amount: parseFloat(installment_amount),
        status: "pending",
      });
    }

    await admin.from("installment_payments").insert(payments);

    return NextResponse.json({ plan }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
