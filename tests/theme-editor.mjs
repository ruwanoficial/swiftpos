import assert from "node:assert/strict";
import {
  switchDesign,
  displaySettings,
} from "../components/storefront/newline/designs.mjs";

const pc = {
  seo_title: "Computer store",
  theme_settings: {
    about: { body: "Repairs" },
    sections: { show_categories: false },
    newline: { accountNumber: "123", heading: "Hardware" },
  },
};
const boutique = switchDesign(pc, "atelier");
assert.equal(boutique.seo_title, "");
boutique.seo_title = "Fashion";
boutique.theme_settings.atelier = { heading: "Evening" };
const restored = switchDesign(JSON.parse(JSON.stringify(boutique)), "newline");
assert.equal(restored.seo_title, pc.seo_title);
assert.deepEqual(restored.theme_settings.about, pc.theme_settings.about);
assert.equal(restored.theme_settings.sections.show_categories, false);
assert.equal(displaySettings(restored.theme_settings).atelier, undefined);
assert.equal(switchDesign(restored, "atelier").seo_title, "Fashion");
for (const design of [restored, boutique]) {
  const settings = design.theme_settings;
  assert.equal(displaySettings(settings).designs, undefined);
  assert.equal(displaySettings(settings).newline.accountNumber, undefined);
  assert.equal(displaySettings(settings, true).newline.accountNumber, "123");
}
assert.equal(
  displaySettings(boutique.theme_settings).newline.heading,
  undefined,
);

const market = switchDesign(
  { ...pc, storefront_allow_orders: true },
  "freshmart",
);
assert.equal(market.storefront_allow_orders, false);
assert.equal(
  displaySettings(market.theme_settings, true).newline.accountNumber,
  undefined,
);
assert.equal(switchDesign(market, "newline").storefront_allow_orders, true);
const { eligible, slots } =
  await import("../components/storefront/newline/market.mjs");
const fruit = { id: "banana", category: "produce" };
assert.equal(eligible({}, fruit), false);
assert.equal(
  eligible(
    { departments: { produce: true }, overrides: { banana: false } },
    fruit,
  ),
  false,
);
assert.equal(eligible({ overrides: { banana: true } }, fruit), true);
const start = Date.parse("2026-12-28T09:01:00+05:30");
assert.equal(slots({}, start)[0], "2026-12-28T08:30:00.000Z");
assert.equal(
  slots({ closed: "2026-12-28" }, start)[0],
  "2026-12-29T04:30:00.000Z",
);

const { atelierSamples } = await import("../components/storefront/newline/atelierSamples.mjs");
const blank = {ts:{template:"atelier"},orders:true,prices:true};
const demo = atelierSamples(blank);
assert.equal(demo.products.length,4);
assert.equal(demo.shop.orders,false);
assert.equal(demo.shop.ts.atelier.reviews,undefined);
assert.equal(atelierSamples(blank,true).shop.ts.atelier.reviews.length,1);
assert.equal(atelierSamples({...blank,prices:false}).products[0].price,null);
assert.equal(blank.orders,true);
