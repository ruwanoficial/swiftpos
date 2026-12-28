import assert from "node:assert/strict";
import { somaSamples,routines } from "../components/storefront/newline/soma.mjs";
import { displaySettings, switchDesign } from "../components/storefront/newline/designs.mjs";

const form = {
  storefront_allow_orders: true,
  theme_settings: {
    template: "atelier",
    atelier: { title: "Fashion" },
    soma: { title: "Botanicals" },
    newline: { accountNumber: "1234" },
  },
};
const mobile = switchDesign(form, "soma");
const ts = displaySettings(mobile.theme_settings);
assert.equal(ts.soma.title, "Botanicals");
assert.equal(ts.atelier, undefined);
assert.equal(ts.newline.accountNumber, undefined);
assert.equal(displaySettings(mobile.theme_settings,true).newline.accountNumber, "1234");
assert.equal(switchDesign(mobile,"atelier").theme_settings.atelier.title,"Fashion");
const shop = { ts, orders:true, prices:false };
const demo = somaSamples(shop);
assert.equal(demo.shop.orders,false);
assert.equal(demo.shop.sample,true);
assert.equal(demo.shop.ts.soma.reviews,undefined);
assert.ok(somaSamples(shop,true).shop.ts.soma.reviews);
assert.ok(demo.products.length);
for(const product of demo.products){
  assert.ok(demo.categories.some(c=>c.id===product.category));
  assert.ok(demo.brands.some(b=>b.id===product.brand));
  for(const option of [product,...product.variants]) {
    assert.equal(option.price,null);
    assert.equal(option.old,null);
  }
}
console.log("Soma settings isolation and sample catalogue passed");

const groups=demo.categories.map(c=>({...c,items:demo.products.filter(p=>p.category===c.id)}));
assert.equal(routines(groups)[0].items.length,2)
assert.equal(routines(groups,"First | Ayurveda\nSecond | Makeup")[0].name,"First")
assert.equal(routines(groups,"Unknown | Other").length,groups.length)
