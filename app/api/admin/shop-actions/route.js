import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { format, addDays } from "date-fns";

export const dynamic = "force-dynamic";

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL?.trim();

const PLAN_LIMITS = {
  starter:    { max_products: 500,  max_staff: 5,  max_locations: 1,  storefront_allowed: true, quotation_allowed: true, monthly_price: 2490 },
  pro:        { max_products: 5000, max_staff: 20, max_locations: 3,  storefront_allowed: true, quotation_allowed: true, monthly_price: 3999 },
  enterprise: { max_products: null, max_staff: 50, max_locations: 10, storefront_allowed: true, quotation_allowed: true, monthly_price: 9999 },
};

export async function POST(request) {
  try {
    // Auth gate — only SUPER_ADMIN_EMAIL can call this
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!SUPER_ADMIN_EMAIL || user?.email !== SUPER_ADMIN_EMAIL) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const admin = createAdminClient();
    const body = await request.json();
    const { action, shopId, plan: planFromBody, days, periodEnd } = body;

    if (!shopId) return NextResponse.json({ error: "shopId required" }, { status: 400 });

    switch (action) {
      case "delete_shop": {
        if (request.headers.get("content-type")?.split(";")[0] !== "application/json" ||
            request.headers.get("sec-fetch-site") === "cross-site") {
          return NextResponse.json({ error: "Invalid request" }, { status: 403 });
        }
        const { confirmation } = body;
        if (typeof shopId !== "string" || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(shopId) ||
            typeof confirmation !== "string" || !confirmation.trim()) {
          return NextResponse.json({ error: "Enter the shop slug to confirm deletion." }, { status: 400 });
        }
        // Match both fields in one statement. The database cascades shop records
        // and detaches user profiles without deleting authentication accounts.
        const { data, error } = await admin.from("shops").delete()
          .eq("id", shopId).eq("slug", confirmation).select("id").maybeSingle();
        if (error) {
          console.error("[admin/delete_shop]", shopId, error.code);
          return NextResponse.json({ error: "Could not delete this shop. Check the server logs before retrying." }, { status: 500 });
        }
        if (!data) {
          return NextResponse.json({ error: "Shop missing or slug changed. Reload the page and check the shop." }, { status: 409 });
        }
        return NextResponse.json({ message: "Shop deleted" });
      }

      // ── Extend trial by N days (default 7) ──────────────────
      case "extend_trial": {
        const numDays = Math.min(Math.max(parseInt(days) || 7, 1), 365);
        const { data: sub } = await admin.from("subscriptions")
          .select("trial_ends_at").eq("shop_id", shopId).single();

        // Extend from current end if not expired, else from today
        const base = sub?.trial_ends_at && new Date(sub.trial_ends_at) > new Date()
          ? new Date(sub.trial_ends_at)
          : new Date();
        const newEnd = addDays(base, numDays);

        await admin.from("subscriptions")
          .update({ trial_ends_at: newEnd.toISOString(), status: "active" })
          .eq("shop_id", shopId);

        return NextResponse.json({
          message: `Trial extended by ${numDays} days → now ends ${format(newEnd, "MMM d, yyyy")}`,
        });
      }

      // ── Manually set billing period end date ─────────────────
      // Use this for: grace periods, late payers, manual renewals
      case "set_period_end": {
        if (!periodEnd) return NextResponse.json({ error: "periodEnd date required" }, { status: 400 });
        const endDate = new Date(periodEnd);
        if (isNaN(endDate.getTime())) return NextResponse.json({ error: "Invalid date" }, { status: 400 });

        await admin.from("subscriptions")
          .update({
            current_period_end: endDate.toISOString(),
            status: "active",            // re-activate if was cancelled
          })
          .eq("shop_id", shopId);

        return NextResponse.json({
          message: `Billing period set to ${format(endDate, "MMM d, yyyy")}`,
        });
      }

      // ── Set plan (starter / pro / enterprise) ────────────────
      case "set_plan":
      case "set_plan_starter":
      case "set_plan_pro":
      case "set_plan_enterprise": {
        // Support both `set_plan` + `plan` body field, and `set_plan_starter` etc.
        const targetPlan = planFromBody ?? action.replace("set_plan_", "");
        const limits = PLAN_LIMITS[targetPlan];
        if (!limits) return NextResponse.json({ error: `Unknown plan: ${targetPlan}` }, { status: 400 });

        const newPeriodEnd = addDays(new Date(), 30);
        await admin.from("subscriptions").upsert({
          shop_id: shopId,
          plan: targetPlan,
          status: "active",
          ...limits,
          current_period_start: new Date().toISOString(),
          current_period_end: newPeriodEnd.toISOString(),
        }, { onConflict: "shop_id" });

        return NextResponse.json({
          message: `Plan set to ${targetPlan} (active until ${format(newPeriodEnd, "MMM d, yyyy")})`,
        });
      }

      // ── Disable account ──────────────────────────────────────
      case "disable": {
        await admin.from("subscriptions").update({ status: "cancelled" }).eq("shop_id", shopId);
        return NextResponse.json({ message: "Account disabled" });
      }

      // ── Re-enable account ────────────────────────────────────
      case "enable": {
        await admin.from("subscriptions").update({ status: "active" }).eq("shop_id", shopId);
        return NextResponse.json({ message: "Account enabled" });
      }

      // ── Toggle storefront on/off ─────────────────────────────
      case "toggle_storefront": {
        const { data: shop } = await admin.from("shops").select("storefront_enabled").eq("id", shopId).single();
        const next = !shop.storefront_enabled;
        await admin.from("shops").update({ storefront_enabled: next }).eq("id", shopId);
        return NextResponse.json({ message: next ? "Storefront enabled" : "Storefront disabled" });
      }

      default:
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
    }
  } catch (err) {
    console.error("[admin/shop-actions]", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
