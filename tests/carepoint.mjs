import assert from 'node:assert/strict'
import {switchDesign,displaySettings} from '../components/storefront/newline/designs.mjs'
import {careSamples,carePreview,careRange} from '../components/storefront/newline/carepoint.mjs'
const initial={storefront_allow_orders:true,seo_title:"PC Store",theme_settings:{newline:{accountNumber:"private"},atelier:{heading:"Boutique"}}}
const care=switchDesign(initial,"carepoint")
assert.equal(care.storefront_allow_orders,false)
care.theme_settings.carepoint={headline:"CarePoint",departments:{public:true}}
care.seo_title="Local pharmacy"
const settings=displaySettings(care.theme_settings,true)
assert.equal(settings.newline.accountNumber,undefined)
assert.equal(settings.atelier,undefined)
const grocery=switchDesign(care,"freshmart")
assert.equal(grocery.storefront_allow_orders,false)
assert.equal(displaySettings(grocery.theme_settings).carepoint,undefined)
const pc=switchDesign(grocery,"newline")
assert.equal(pc.storefront_allow_orders,true)
assert.equal(pc.seo_title,initial.seo_title)
assert.equal(switchDesign(pc,"carepoint").seo_title,care.seo_title)
const shop={ts:settings,orders:false,prices:false}
const samples=careSamples(shop)
assert.equal(samples.products.length,6)
assert.equal(samples.shop.ts.carepoint.reviews,undefined)
assert.ok(samples.products.every(p=>p.variants.every(v=>v.price===null&&v.old===null)))
const data={products:[{category:"public",brand:"A"},{category:"hidden",brand:"B"},{category:null}],categories:[{id:"public"},{id:"hidden"}],brands:[{id:"A"},{id:"B"}]}
const range=careRange(settings.carepoint,data.categories,data.products,data.brands)
assert.deepEqual(range.products,[data.products[0]])
assert.deepEqual(range.brands,[data.brands[0]])
assert.deepEqual(carePreview(shop,data).categories,[data.categories[0]])
assert.equal(carePreview(shop,{...data,empty:true}).shop.sample,true)
assert.equal(carePreview({ts:{carepoint:{samples:false}}},{...data,empty:true}).products.length,0)
console.log("CarePoint visibility, samples and theme switching passed")
