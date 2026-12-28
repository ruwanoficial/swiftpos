import assert from "node:assert/strict";
import { vehicleRows, torqueSamples, applications, matchesPart } from "../components/storefront/newline/torque.mjs";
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

const rows=vehicleRows(demo.products)
assert.equal(new Set(rows.map(r=>r.type)).size,5)
const onlyCars={vehicleTypes:[{name:"Car",enabled:true},{name:"Van",enabled:false}]}
assert.deepEqual([...new Set(vehicleRows(demo.products,onlyCars).map(r=>r.type))],["Car"])
const legacy=[{description:"Fits: Example | Test | 2018"}]
assert.equal(vehicleRows(legacy)[0].type,"Unclassified")
assert.equal(vehicleRows(legacy,{...onlyCars,legacyType:"Car"})[0].type,"Car")
assert.equal(vehicleRows(legacy,{legacyType:"off"}).length,0)
assert.equal(vehicleRows([{description:"Fits: Threewheel | Demo | Test | 2020"}])[0].type,"Three-wheeler")
assert.equal(vehicleRows([{description:"Fits: Forklift | Demo | Test | 2020"}],{vehicleTypes:[{name:"Forklift",enabled:true}]})[0].type,"Forklift")
assert.equal(vehicleRows(demo.products,{vehicleTypes:[]}).length,0)
