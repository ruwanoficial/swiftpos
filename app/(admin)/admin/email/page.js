import SettingsHeader from "../SettingsHeader"
import { MARKETING_ORIGIN } from "@/lib/utils/domains.mjs";
import AuthTemplates from "./AuthTemplates";
import { message } from "@/lib/email/templates/message.mjs";
import { createClient } from "@/lib/supabase/server";
import { sendEmail, sender, platformUrl } from "@/lib/email/send";
import { redirect } from "next/navigation";

async function recipient() {
  const {
    data: { user },
  } = await (await createClient()).auth.getUser();
  if (!user?.email || user.email !== process.env.SUPER_ADMIN_EMAIL?.trim())
    redirect("/login");
  return user.email;
}
async function test() {
  "use server";
  const to = await recipient();
  const { error } = await sendEmail({
    to,
    ...message({
      title: "Test email received",
      body: "Your application mail connection is working. Test signup and recovery separately in Supabase.",
      url: platformUrl + "/admin/email",
      label: "Review email settings",
    }),
  });
  redirect("/admin/email?test=" + (error ? "failed" : "accepted"));
}
export default async function Email({ searchParams }) {
  const email = await recipient();
  const { test: status } = await searchParams;
  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6 text-slate-900">
      <SettingsHeader active="email"/>
      <section className="space-y-4 rounded-2xl border border-slate-200 p-6 bg-slate-50">
        <h2 className="text-lg font-semibold">Application email and alerts</h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          {Object.entries({
            "Resend API key": process.env.RESEND_API_KEY
              ? "Configured"
              : "Missing",
            "Scheduled reminders": process.env.CRON_SECRET
              ? "Secret configured"
              : "Missing CRON_SECRET",
            Sender: sender,
            "Platform alerts": process.env.ALERT_EMAIL || email,
            "Shop order alerts":
              process.env.ALERT_SHOP_ORDERS !== "false"
                ? "Owner and platform"
                : "Shop owner only",
            "Telegram alerts":
              process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID
                ? "Configured"
                : "Optional · not configured",
            "Reply address": process.env.EMAIL_REPLY_TO || "Sender address",
          }).map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm text-slate-600">{k}</dt>
              <dd className="break-words">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-slate-600 text-sm">
          Set EMAIL_FROM to a verified Resend sender in the application
          environment. Test messages go only to {email}.
        </p>
        <form action={test}>
          <button
            disabled={!process.env.RESEND_API_KEY}
            className="px-4 py-2 rounded-lg bg-blue-600 disabled:opacity-40"
          >
            Send me a test email
          </button>
        </form>
        {status && (
          <p role="status">
            {status === "accepted"
              ? "Resend accepted the message. Check your inbox and spam folder."
              : "Delivery request failed. Check the API key and sender verification."}
          </p>
        )}
      </section>
      <section className="space-y-3 p-6 rounded-2xl border border-slate-200">
        <h2 className="font-semibold">Sign-in and account recovery</h2>
        <p className="text-sm text-slate-600">
          Supabase Auth sends these emails separately. Configure its SMTP
          sender, use {MARKETING_ORIGIN} as the site URL and allow these
          redirect URLs.
        </p>
        {[MARKETING_ORIGIN, platformUrl].flatMap((origin) =>
          ["signup", "login", "recovery"].map((flow) => (
            <code key={origin + flow} className="block break-all text-sky-700">
              {origin}/auth/callback/{flow}
            </code>
          )),
        )}
        <code className="block break-all text-sky-700">
          {platformUrl}/auth/buyer
        </code>
      </section>
      <AuthTemplates />
    </main>
  );
}
