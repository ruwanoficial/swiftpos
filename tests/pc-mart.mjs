import assert from "node:assert/strict";
import {
  normalizeDomainInput,
  domainError,
  domainPatch,
} from "../lib/utils/domains.mjs";
assert.deepEqual(domainPatch({}, "", ""), {});
assert.deepEqual(domainPatch({}, "example.lk", ""), {
  storefront_custom_domain: "example.lk",
});
assert.deepEqual(domainPatch({ pos_custom_domain: "pos.example.lk" }, "", ""), {
  pos_custom_domain: null,
});
import { printLogo, printWhenReady } from "../lib/utils/print-logo.mjs";
import { editions } from "../components/storefront/newline/catalog.mjs";

assert.deepEqual(
  editions.map((t) => t.name),
  ["PC Mart"],
);
assert.equal(
  normalizeDomainInput(" https://WWW.Example.LK/contact "),
  "www.example.lk",
);
assert.equal(domainError("example.lk", "pos.example.lk"), null);
assert.ok(domainError("ceylonra.eu.cc", ""));
assert.ok(domainError("", "www.ceylonra.eu.cc"));
assert.ok(domainError("shop.ceylonra.eu.cc", ""));
assert.equal(domainError("newline.example.lk", "pos.newline.example.lk"), null);
assert.equal(domainError("", ""), null);
assert.ok(domainError("www.example.lk", "example.lk"));
assert.ok(domainError("not a host", ""));
assert.ok(domainError("example.vercel.app", ""));
const shop = { logo_url: "https://example.lk/logo.png?t=123" };
assert.match(printLogo(shop, true), /logo.png\?t=123/);
assert.match(printLogo(shop, true), /width:16mm/);
assert.match(printLogo(shop), /width:12mm/);
const sized = {...shop,pos_settings:{receipt_logo_mm:22,invoice_logo_mm:10}};
assert.match(printLogo(sized,true), /width:22mm/);
assert.match(printLogo(sized), /width:10mm/);
assert.match(printLogo({...shop,pos_settings:{invoice_logo_mm:999}}), /width:40mm/);
shop.receipt_show_logo = false;
assert.equal(printLogo(shop, true), "");
assert.match(printLogo(shop), /shop-logo/);
assert.equal(printLogo({ logo_url: "invalid" }), "");
let decoded,
  printed = false;
const image = {
  decode: () =>
    new Promise((resolve) => {
      decoded = resolve;
    }),
};
printWhenReady({
  document: { images: [image] },
  print() {
    printed = true;
  },
});
assert.equal(printed, false);
decoded();
await new Promise((resolve) => setImmediate(resolve));
assert.equal(printed, true);
console.log("PC Mart, domain and print checks passed");

import { buildReceiptHtml } from "../lib/utils/receipt.mjs";
const order = {
  order_number: "R-001",
  users: { full_name: "Cashier A" },
  tax_amount: 10,
  total: 110,
  subtotal: 100,
  refund_amount: 20,
  created_at: "2026-01-01T00:00:00Z",
};
const receipt = buildReceiptHtml(
  order,
  [{ product_name: "A < B", quantity: 1, unit_price: 100, total: 100 }],
  [],
  { receipt_header: "<img>", timezone: "Asia/Colombo" },
);
for (const phrase of [
  "A &lt; B",
  "&lt;img&gt;",
  "Cashier A",
  "05:30",
  "Net total",
  "90.00",
])
  assert.ok(receipt.includes(phrase), phrase);
const hidden = buildReceiptHtml(order, [], [], {
  receipt_show_cashier: false,
  receipt_show_order_number: false,
  receipt_show_tax: false,
});
assert.doesNotMatch(hidden, /R-001|Cashier A|Tax/);
console.log("Thermal receipt controls and totals passed");
