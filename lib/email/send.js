import { Resend } from "resend";
import { PLATFORM_HOST } from "@/lib/utils/domains.mjs";

export const platformUrl = "https://" + PLATFORM_HOST;
export const sender =
  process.env.EMAIL_FROM?.trim() || "SwiftPOS <hello@swiftpos.lk>";
export async function sendEmail({ to, subject, html }) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("[email] Missing RESEND_API_KEY");
    return { error: { message: "Missing RESEND_API_KEY" } };
  }
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const result = await resend.emails.send({
      from: sender,
      replyTo: process.env.EMAIL_REPLY_TO?.trim() || undefined,
      to,
      subject,
      html,
    });
    if (result.error)
      console.error("[email] Provider rejected mail", result.error.name);
    return result;
  } catch {
    console.error("[email] Provider connection failed");
    return { error: { message: "Could not reach Resend." } };
  }
}
