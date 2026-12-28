import assert from "node:assert/strict";
import { torqueSamples, applications, matchesPart } from "../components/storefront/newline/torque.mjs";
import { displaySettings, switchDesign } from "../components/storefront/newline/designs.mjs";

const form = {
  storefront_allow_orders: true,
  theme_settings: {
    template: "atelier",
    atelier: { title: "Fashion" },
    torque: { title: "Parts" },
    newline: { accountNumber: "1234" },
  },
};
const mobile = switchDesign(form, "torque");
const ts = displaySettings(mobile.theme_settings);
assert.equal(ts.torque.title, "Parts");
assert.equal(ts.atelier, undefined);
assert.equal(ts.newline.accountNumber, undefined);
assert.equal(displaySettings(mobile.theme_settings,true).newline.accountNumber, "1234");
assert.equal(switchDesign(mobile,"atelier").theme_settings.atelier.title,"Fashion");
const shop = { ts, orders:true, prices:false };
const demo = torqueSamples(shop);
assert.equal(demo.shop.orders,false);
assert.equal(demo.shop.sample,true);
assert.equal(demo.shop.ts.torque.reviews,undefined);
assert.ok(torqueSamples(shop,true).shop.ts.torque.reviews);
assert.ok(demo.products.length);
for(const product of demo.products){
  assert.ok(demo.categories.some(c=>c.id===product.category));
  assert.ok(demo.brands.some(b=>b.id===product.brand));
  for(const option of [product,...product.variants]) {
    assert.equal(option.price,null);
    assert.equal(option.old,null);
  }
}
console.log("Torque settings isolation and sample catalogue passed");

assert.equal(applications({description:"Fits: Meridian | City | 2021-2019"}).length,0)
assert.equal(applications({description:"Fits: Some make | Model A | 2015"})[0].end,2015)
assert.equal(applications(demo.products[1]).length,2)
assert.ok(matchesPart(demo.products[0],"br408"))
assert.ok(!matchesPart(demo.products[1],"br408"))
