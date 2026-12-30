import { planPrice } from "../../billing-plans.mjs";
import { message } from "./message.mjs";
function trial(
  { firstName, shopName, deadline, billingUrl, daysLeft },
  expired,
) {
  return message({
    section: "Trial subscription",
    title: expired
      ? "Your trial has ended"
      : daysLeft <= 1
        ? "Your trial ends tomorrow"
        : "Your trial ends soon",
    body:
      "Hi " +
      firstName +
      ", choose a plan to " +
      (expired ? "resume" : "continue") +
      " processing sales at " +
      shopName +
      "." +
      (deadline
        ? " Without an upgrade, your shop and its data will be permanently deleted after the date below. A pending payment pauses deletion during review."
        : ""),
    rows: [
      ["Starter plan", planPrice("starter") + " / month"],
      ["Deletion deadline", deadline],
    ],
    url: billingUrl,
    label: "View plans and pay",
  });
}
export function trialReminderEmail(args) {
  return trial(args, false);
}
export function trialExpiredEmail(args) {
  return trial(args, true);
}
export function renewalReminderEmail({
  firstName,
  shopName,
  planName,
  price,
  renewalDate,
  billingUrl,
}) {
  return message({
    section: "Subscription",
    title: "Your renewal is coming up",
    body:
      "Hi " +
      firstName +
      ", renew your subscription to keep " +
      shopName +
      " running without interruption.",
    rows: [
      ["Plan", planName],
      ["Renewal date", renewalDate],
      ["Amount due", price],
    ],
    url: billingUrl,
    label: "Review billing",
  });
}
