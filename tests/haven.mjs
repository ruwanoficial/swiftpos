import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { havenSamples, art } from "../components/storefront/newline/haven.mjs";
import {
  displaySettings,
  designId,
} from "../components/storefront/newline/designs.mjs";
import { initialStorefront, themeArt } from "../lib/storeThemes.mjs";
for (const type of ["general", "restaurant", "hardware"]) {
  const storefront = initialStorefront(type);
  assert.equal(designId(storefront.theme_settings), "haven");
  assert.equal(storefront.storefront_allow_orders, false);
}
assert.equal(themeArt("haven"), art);
assert(existsSync("public" + art));
const ts = displaySettings({
  template: "haven",
  haven: { title: "My shop" },
  newline: { accountNumber: "secret" },
  atelier: { title: "unrelated" },
});
assert(!ts.atelier && !ts.newline.accountNumber);
assert.equal(ts.haven.title, "My shop");
const demo = havenSamples({ ts, prices: true, orders: true });
assert(demo.shop.sample && !demo.shop.orders && !demo.shop.ts.haven.reviews);
assert(havenSamples({ ts }, true).shop.ts.haven.reviews.includes("Sample"));
assert(
  demo.products.every(
    (p) =>
      existsSync("public" + p.images[0]) &&
      demo.categories.some((c) => c.id === p.category),
  ),
);
assert(
  havenSamples({ ts, prices: false }).products.every(
    (p) => p.price === null && p.old === null,
  ),
);
console.log(
  "Haven catalogue, theme isolation, sample assets and signup defaults passed",
);

assert(!demo.products.some(p=>p.images.some(src=>src.includes("/soma/"))))
assert.equal(demo.categories.length,6)
