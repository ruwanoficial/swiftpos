import { Resend } from "resend";

const FROM = "SwiftPOS <hello@swiftpos.lk>";
const REPLY_TO = "support@swiftpos.lk";

/**
 * Send an email via Resend.
 * @param {{ to: string, subject: string, html: string }} opts
 */
export async function sendEmail({ to, subject, html }) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("[email] RESEND_API_KEY not set — skipping email send");
    return { error: null };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  const { data, error } = await resend.emails.send({
    from: FROM,
    reply_to: REPLY_TO,
    to,
    subject,
    html,
  });

  if (error) {
    console.error("[email] Failed to send:", error);
  }

  return { data, error };
}
