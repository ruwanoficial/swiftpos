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
    subject: "SwiftPOS email test",
    html: "<p>SwiftPOS successfully reached your inbox.</p><p>Welcome messages and billing reminders use this sender.</p>",
  });
  redirect("/admin/email?test=" + (error ? "failed" : "accepted"));
}
export default async function Email({ searchParams }) {
  const email = await recipient();
  const { test: status } = await searchParams;
  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6 text-white">
      <h1 className="text-2xl font-bold">Email delivery</h1>
      <section className="space-y-4 rounded-2xl border border-white/10 p-6 bg-white/5">
        <h2 className="text-lg font-semibold">
          Welcome and subscription emails
        </h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          {Object.entries({
            "Resend API key": process.env.RESEND_API_KEY
              ? "Configured"
              : "Missing",
            "Scheduled reminders": process.env.CRON_SECRET
              ? "Secret configured"
              : "Missing CRON_SECRET",
            Sender: sender,
            "Reply address": process.env.EMAIL_REPLY_TO || "Sender address",
          }).map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm text-slate-400">{k}</dt>
              <dd className="break-words">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-slate-300 text-sm">
          Set EMAIL_FROM to a verified Resend sender in the application environment. Test messages go
          only to {email}.
        </p>
        <form action={test}>
          <button
            disabled={!process.env.RESEND_API_KEY}
            className="px-4 py-2 rounded-lg bg-violet-600 disabled:opacity-40"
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
      <section className="space-y-3 p-6 rounded-2xl border border-white/10">
        <h2 className="font-semibold">Sign-in and account recovery</h2>
        <p className="text-sm text-slate-300">
          Supabase Auth sends these emails separately. Configure its SMTP
          sender, use {platformUrl} as the site URL and allow these redirect
          URLs.
        </p>
        {["signup", "login", "recovery"].map((flow) => (
          <code key={flow} className="block break-all text-sky-300">
            {platformUrl}/auth/callback/{flow}
          </code>
        ))}
      </section>
    </main>
  );
}
