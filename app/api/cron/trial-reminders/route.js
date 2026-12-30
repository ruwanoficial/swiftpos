import { planPrice, deletionDeadline } from "@/lib/billing-plans.mjs";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendEmail, platformUrl } from "@/lib/email/send";
import {
  trialReminderEmail,
  trialExpiredEmail,
} from "@/lib/email/templates/trial-reminder";

// Lightweight admin client — no cookies needed
function getAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}

// Call this route via a Vercel cron job or external scheduler daily at 8 AM
// Add to vercel.json: { "crons": [{ "path": "/api/cron/trial-reminders", "schedule": "0 3 * * *" }] }
export async function GET(request) {
  // Protect with a secret token
  const auth = request.headers.get("authorization");
  if (
    !process.env.CRON_SECRET ||
    auth !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = getAdmin();
  const { data: removed, error: cleanupError } = await admin.rpc(
    "cleanup_expired_trials", {p_admin: process.env.SUPER_ADMIN_EMAIL?.trim() || null},
  );
  if (cleanupError) console.error("[trials] cleanup failed", cleanupError.code);
  const appUrl = platformUrl;
  let failed = cleanupError ? 1 : 0;
  const now = new Date();

  // ─── Day 2 reminder: trial ends in 1 day ───────────────────────────────────
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStart = new Date(tomorrow);
  tomorrowStart.setHours(0, 0, 0, 0);
  const tomorrowEnd = new Date(tomorrow);
  tomorrowEnd.setHours(23, 59, 59, 999);

  const { data: endingSoon, error: endingSoonError } = await admin
    .from("subscriptions")
    .select(
      "shop_id, trial_ends_at, trial_delete_at, shops(name, slug, email, users(full_name, email, role, is_active))",
    )
    .eq("plan", "trial")
    .eq("status", "active")
    .gte("trial_ends_at", tomorrowStart.toISOString())
    .lte("trial_ends_at", tomorrowEnd.toISOString());

  if (endingSoonError) failed++;
  let remindersSent = 0;
  for (const sub of endingSoon ?? []) {
    const shop = sub.shops;
    const user = shop?.users?.find((u) => u.role === "owner" && u.is_active);
    if (!user?.email) continue;

    const daysLeft = Math.max(
      0,
      Math.ceil((new Date(sub.trial_ends_at) - now) / (1000 * 60 * 60 * 24)),
    );
    const { subject, html, text } = trialReminderEmail({
      firstName: user.full_name?.split(" ")[0] ?? "there",
      shopName: shop.name,
      shopSlug: shop.slug,
      deadline: deletionDeadline(sub.trial_delete_at),
      daysLeft,
      billingUrl: `${appUrl}/settings?tab=billing`,
    });

    const delivery = await sendEmail({ to: user.email, subject, html, text });
    if (delivery.error) {
      failed++;
      continue;
    }
    remindersSent++;
  }

  // ─── Trials that ended yesterday ────────────────────────────────
  const yesterdayStart = new Date(now);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  yesterdayStart.setHours(0, 0, 0, 0);

  const { data: justExpired, error: justExpiredError } = await admin
    .from("subscriptions")
    .select(
      "shop_id, trial_ends_at, trial_delete_at, shops(name, slug, email, users(full_name, email, role, is_active))",
    )
    .eq("plan", "trial")
    .eq("status", "active")
    .lt(
      "trial_ends_at",
      new Date(new Date(now).setHours(0, 0, 0, 0)).toISOString(),
    )
    .gte("trial_ends_at", yesterdayStart.toISOString());

  if (justExpiredError) failed++;
  let expiredSent = 0;
  for (const sub of justExpired ?? []) {
    const shop = sub.shops;
    const user = shop?.users?.find((u) => u.role === "owner" && u.is_active);
    if (!user?.email) continue;

    const { subject, html, text } = trialExpiredEmail({
      firstName: user.full_name?.split(" ")[0] ?? "there",
      shopName: shop.name,
      shopSlug: shop.slug,
      deadline: deletionDeadline(sub.trial_delete_at),
      billingUrl: `${appUrl}/settings?tab=billing`,
    });

    const delivery = await sendEmail({ to: user.email, subject, html, text });
    if (delivery.error) {
      failed++;
      continue;
    }
    expiredSent++;
  }

  // ─── Renewal reminder: paid plan ends in 3 days ────────────────────────────
  const in3Days = new Date(now);
  in3Days.setDate(in3Days.getDate() + 3);
  const in3Start = new Date(in3Days);
  in3Start.setHours(0, 0, 0, 0);
  const in3End = new Date(in3Days);
  in3End.setHours(23, 59, 59, 999);

  const { data: renewalSoon, error: renewalSoonError } = await admin
    .from("subscriptions")
    .select(
      "shop_id, plan, current_period_end, shops(name, slug, users(full_name, email, role, is_active))",
    )
    .eq("status", "active")
    .neq("plan", "trial")
    .gte("current_period_end", in3Start.toISOString())
    .lte("current_period_end", in3End.toISOString());

  const PLAN_NAMES = {
    starter: "Starter",
    pro: "Pro",
    enterprise: "Enterprise",
  };

  if (renewalSoonError) failed++;
  let renewalsSent = 0;
  for (const sub of renewalSoon ?? []) {
    const shop = sub.shops;
    const user = shop?.users?.find((u) => u.role === "owner" && u.is_active);
    if (!user?.email) continue;

    const { renewalReminderEmail } =
      await import("@/lib/email/templates/trial-reminder");

    const renewalDate = new Date(sub.current_period_end).toLocaleDateString(
      "en-LK",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      },
    );

    const { subject, html, text } = renewalReminderEmail({
      firstName: user.full_name?.split(" ")[0] ?? "there",
      shopName: shop.name,
      planName: PLAN_NAMES[sub.plan] ?? sub.plan,
      price: planPrice(sub.plan),
      renewalDate,
      billingUrl: `${appUrl}/settings?tab=billing`,
    });

    const delivery = await sendEmail({ to: user.email, subject, html, text });
    if (delivery.error) {
      failed++;
      continue;
    }
    renewalsSent++;
  }

  return NextResponse.json({
    ok: failed === 0,
    failed,
    removed,
    remindersSent,
    expiredSent,
    renewalsSent,
    timestamp: now.toISOString(),
  });
}
