import { Resend } from "resend";
import { PLATFORM_HOST } from "@/lib/utils/domains.mjs";

export const platformUrl = "https://" + PLATFORM_HOST;
export const sender =
  process.env.EMAIL_FROM?.trim() || "Ceylonra <hello@ceylonra.com>";
export async function sendEmail({ to, subject, html, text, key }) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("[email] Missing RESEND_API_KEY");
    return { error: { message: "Missing RESEND_API_KEY" } };
  }
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    if (typeof to !== "string" || !/^\S+@[^\s,;]+$/.test(to) || /[,;]/.test(to))
      return { error: { message: "Invalid recipient" } };
    const deliver = () =>
      resend.emails.send(
        {
          from: sender,
          replyTo: process.env.EMAIL_REPLY_TO?.trim() || undefined,
          to,
          subject: subject.replace(/[\r\n]+/g, " "),
          html,
          text,
        },
        key ? { idempotencyKey: key } : undefined,
      );
    let result = await deliver();
    if (result.error?.name === "rate_limit_exceeded") {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      result = await deliver();
    }
    if (result.error)
      console.error("[email] Provider rejected mail", result.error.name);
    return result;
  } catch {
    console.error("[email] Provider connection failed");
    return { error: { message: "Could not reach Resend." } };
  }
}
