import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { message } from "../lib/email/templates/message.mjs";
import { authTemplates } from "../lib/email/templates/auth.mjs";
assert.equal(authTemplates.length, 6);
for (const t of authTemplates) {
  assert(t.html.includes("Ceylonra"));
  if (["Confirm signup", "Reset password"].includes(t.name)) {
    assert(t.html.includes("https://ceylonra.com/auth/buyer"));
    assert(t.html.includes("{{ .Token }}"));
    assert(t.html.includes("{{ .ConfirmationURL }}"));
  }
}
assert(
  !message({
    brand: "<b>",
    title: "Test",
    body: "<img>",
    url: "javascript:alert(1)",
  }).html.includes("<img>"),
);
const deliveries = [],
  jobs = [],
  phone = [];
let confirmed = true;
const db = {
  from(table) {
    const data = {
      shops: { id: "s", name: "A < B", slug: "demo" },
      users: { email: "owner@example.test" },
      storefront_orders: {
        id: "order",
        order_number: "01",
        buyer_id: "buyer",
        payment_status: "pending",
        status: "pending",
        total: 2200,
      },
      market_pickups: {
        id: "pickup-number",
        buyer: "buyer",
        status: "requested",
      },
    }[table];
    return {
      select() {
        return this;
      },
      eq() {
        return this;
      },
      limit() {
        return this;
      },
      single() {
        return { data };
      },
      maybeSingle() {
        return { data };
      },
    };
  },
  auth: {
    admin: {
      getUserById: () => ({
        data: {
          user: { email: "buyer@example.test", email_confirmed_at: confirmed },
        },
      }),
    },
  },
};
const source = readFileSync("lib/email/events.js", "utf8")
  .replace(/^import .*$/gm, "")
  .replaceAll("export ", "");
const events = new Function(
  "after",
  "createAdminClient",
  "sendEmail",
  "platformUrl",
  "message",
  "baseUrl",
  "process",
  "fetch",
  source + ";return {domainNotice,billingNotice,shopNotice}",
)(
  (job) => jobs.push(job),
  () => db,
  (m) => deliveries.push(m),
  "https://ceylonra.com",
  message,
  () => "https://example.test",
  {
    env: {
      RESEND_API_KEY: "fixture",
      SUPER_ADMIN_EMAIL: "admin@example.test",
      TELEGRAM_CHAT_ID: "fixture",
      TELEGRAM_BOT_TOKEN: "test",
    },
  },
  (url, options) => {
    phone.push(options.body);
    return { ok: true };
  },
);
async function check(...recipients) {
  deliveries.length = 0;
  await jobs.shift()();
  assert.deepEqual(
    deliveries.map((m) => m.to).sort(),
    recipients.map((r) => r + "@example.test").sort(),
  );
  assert(
    deliveries.every(
      (m) => !m.html.includes("A < B") && m.html.includes("<!doctype html>"),
    ),
  );
}
events.shopNotice("s", "new", "01");
await check("owner", "buyer", "admin");
events.shopNotice("s", "slip", "01");
await check("owner", "buyer");
events.shopNotice("s", "status", "01");
await check("buyer");
events.shopNotice("s", "pickup", "01");
await check("owner", "buyer");
confirmed = false;
events.shopNotice("s", "status", "01");
await check();
events.domainNotice({
  shop_id: "s",
  id: "id",
  revision: 1,
  status: "requested",
});
await check("admin");
events.domainNotice({
  shop_id: "s",
  id: "id",
  revision: 2,
  status: "published",
});
await check("owner");
events.billingNotice("s", "starter", "submitted", "key");
await check("owner", "admin");
assert.equal(phone.length, 3);
assert(!phone.join("").includes("buyer@example.test"));
console.log(
  "Auth templates, shop and platform recipients, Telegram and escaping passed",
);
