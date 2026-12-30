import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PLATFORM_HOST } from "../lib/utils/domains.mjs";
const source = (f) => readFileSync("lib/email/" + f, "utf8");
const loadTemplate = (f) =>
  import(new URL("../lib/email/templates/" + f + ".js", import.meta.url));
const { welcomeEmail } = await loadTemplate("welcome");
const { trialReminderEmail, trialExpiredEmail, renewalReminderEmail } =
  await loadTemplate("trial-reminder");
const base = "https://" + PLATFORM_HOST;
const args = {
  firstName: "A < B",
  shopName: "Demo & Co",
  shopSlug: "demo",
  daysLeft: 1,
  deadline: "15 Jan 2027",
  trialDays: 3,
  dashboardUrl: base + "/dashboard",
  storefrontUrl: base + "/store/demo",
  billingUrl: base + "/settings?tab=billing",
  renewalDate: "12 January",
  planName: "Pro",
  price: "Rs. 3,999",
};
const welcome = welcomeEmail(args);
for (const path of [
  "/dashboard",
  "/pos",
  "/settings",
  "/products/new",
  "/store/demo",
])
  assert.ok(welcome.html.includes(base + path));
assert.ok(!welcome.html.includes("/dashboard/"));
for (const template of [
  trialReminderEmail,
  trialExpiredEmail,
  renewalReminderEmail,
]) {
  const { html } = template(args);
  assert.ok(html.includes(args.billingUrl));
  if (template !== renewalReminderEmail) {
    assert.ok(html.includes("Rs. 1,490"));
    assert.ok(html.includes(args.deadline));
  }
  assert.ok(!html.includes("A < B"));
}
const settings = {
  EMAIL_FROM: "sender@example.test",
  EMAIL_REPLY_TO: "support@example.test",
};
let payload;
class MockResend {
  emails = {
    async send(p) {
      payload = p;
      return { data: { id: "mail-1" }, error: null };
    },
  };
}
const send = Function(
  "Resend",
  "PLATFORM_HOST",
  "process",
  source("send.js")
    .replace(/^import .*$/gm, "")
    .replaceAll("export ", "") + ";return sendEmail",
)(MockResend, PLATFORM_HOST, { env: settings });
const message = { to: "test@example.test", ...welcome };
assert.ok((await send(message)).error);
assert.equal(payload, undefined);
settings.RESEND_API_KEY = "fixture";
assert.equal((await send(message)).data.id, "mail-1");
assert.equal(payload.replyTo, settings.EMAIL_REPLY_TO);
assert.equal(payload.from, settings.EMAIL_FROM);
console.log(
  "Welcome, reminders, missing configuration and mock Resend checks passed",
);

const { authTemplates } = await import("../lib/email/templates/auth.mjs");
const reauth = authTemplates.find((t) => t.name === "Reauthentication");
assert.match(reauth.html, /48px/);
assert.equal(reauth.html.split("{{ .Token }}").length, 2);
assert(!reauth.html.includes(".ConfirmationURL"));
const { message: render } = await import("../lib/email/templates/message.mjs");
const otp = render({ title: "Verify", body: "Enter code", otp: "012345" });
assert(otp.html.includes("012345") && otp.text.includes("012345"));
const { orderConfirmationEmail } = await loadTemplate("order-confirmation");
const order = orderConfirmationEmail({
  ...args,
  customerName: "<Test>",
  orderNumber: 23,
  items: [{ name: "Tea & coffee", quantity: 2, price: 100 }],
  total: 200,
  subtotal: 200,
  paymentMethod: "bank_transfer",
});
assert(
  order.html.includes("Tea &amp; coffee") && !order.html.includes("<Test>"),
);
assert(order.text.includes("Bank transfer") && order.text.includes("200.00"));

for (const { html } of [...authTemplates, welcome, otp]) {
  assert.ok(html.includes('bgcolor="#193fb9"'));
  assert.ok(html.includes('bgcolor="#ee5e22"'));
  assert.doesNotMatch(html, /<img\b/i);
}
