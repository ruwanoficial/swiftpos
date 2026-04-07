import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { addMonths, addWeeks, format } from "date-fns";

// POST — record a payment for an installment
export async function POST(request, { params }) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
    const shopId = profile.shop_id;

    const body = await request.json();
    const { payment_id, paid_date, payment_method, notes } = body;

    // Fetch the payment record
    const { data: payment, error: payErr } = await admin
      .from("installment_payments")
      .select("*")
      .eq("id", payment_id)
      .eq("shop_id", shopId)
      .single();

    if (payErr || !payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });

    // Mark payment as paid
    const { error: updateErr } = await admin
      .from("installment_payments")
      .update({ status: "paid", paid_date: paid_date ?? format(new Date(), "yyyy-MM-dd"), payment_method: payment_method ?? "cash", notes: notes ?? null })
      .eq("id", payment_id);

    if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 500 });

    // Update plan: increment paid_installments, calculate next_due_date
    const { data: plan } = await admin
      .from("installment_plans")
      .select("*")
      .eq("id", params.id)
      .eq("shop_id", shopId)
      .single();

    const newPaidCount = (plan.paid_installments ?? 0) + 1;
    const isComplete = newPaidCount >= plan.total_installments;

    let nextDueDate = null;
    if (!isComplete) {
      const lastDue = new Date(payment.due_date);
      nextDueDate = plan.frequency === "weekly"
        ? format(addWeeks(lastDue, 1), "yyyy-MM-dd")
        : format(addMonths(lastDue, 1), "yyyy-MM-dd");
    }

    const { data: updatedPlan } = await admin
      .from("installment_plans")
      .update({
        paid_installments: newPaidCount,
        status: isComplete ? "completed" : "active",
        next_due_date: nextDueDate,
      })
      .eq("id", params.id)
      .select()
      .single();

    return NextResponse.json({ plan: updatedPlan });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
