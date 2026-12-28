import assert from "node:assert/strict";
import { signalSamples } from "../components/storefront/newline/signal.mjs";
import { displaySettings, switchDesign } from "../components/storefront/newline/designs.mjs";

const form = {
  storefront_allow_orders: true,
  theme_settings: {
    template: "atelier",
    atelier: { title: "Fashion" },
    signal: { title: "Phones" },
    newline: { accountNumber: "1234" },
  },
};
const mobile = switchDesign(form, "signal");
const ts = displaySettings(mobile.theme_settings);
assert.equal(ts.signal.title, "Phones");
assert.equal(ts.atelier, undefined);
assert.equal(ts.newline.accountNumber, undefined);
assert.equal(displaySettings(mobile.theme_settings,true).newline.accountNumber, "1234");
assert.equal(switchDesign(mobile,"atelier").theme_settings.atelier.title,"Fashion");
const shop = { ts, orders:true, prices:false };
const demo = signalSamples(shop);
assert.equal(demo.shop.orders,false);
assert.equal(demo.shop.sample,true);
assert.equal(demo.shop.ts.signal.reviews,undefined);
assert.ok(signalSamples(shop,true).shop.ts.signal.reviews);
assert.ok(demo.products.length);
for(const product of demo.products){
  assert.ok(demo.categories.some(c=>c.id===product.category));
  assert.ok(demo.brands.some(b=>b.id===product.brand));
  for(const option of [product,...product.variants]) {
    assert.equal(option.price,null);
    assert.equal(option.old,null);
  }
}
console.log("Signal settings isolation and sample catalogue passed");
