import {localProducts} from "../lib/branch-products.mjs"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {createClient} from "@supabase/supabase-js"
import * as sales from "../lib/utils/sales.mjs"

const clock=sales.calendar("Asia/Colombo")
const bounds=clock.range("2026-12-27","2026-12-27")
assert.equal(bounds.start,"2026-12-26T18:30:00.000Z")
assert.equal(bounds.end,"2026-12-27T18:30:00.000Z")
assert.throws(()=>clock.range("2026-02-30","2026-03-01"))
assert.throws(()=>clock.range("2026-12-28","2026-12-27"))
const zone=sales.calendar("America/New_York").range("2026-03-08","2026-03-08")
assert.equal(Date.parse(zone.end)-Date.parse(zone.start),23*3600000)
const records=Array.from({length:1101},(_,i)=>({
 id:String(i),order_number:"ORD-"+i,created_at:new Date(Date.parse(bounds.start)+i*1000).toISOString(),
 completed_at:i===1100?null:new Date(Date.parse(bounds.start)+i*1000).toISOString(),
 customers:i%2?{name:"Shopper"}:null,customer_id:i%2?"buyer":null,subtotal:100,total:100,
 refund_amount:i===100?25:0,tax_amount:0,payment_method:"cash"
}))
let fail=false
const db=createClient("https://fixture.invalid","fixture",{global:{fetch:async(url,opts)=>{
 const {pathname,searchParams:q}=new URL(url)
 const table=pathname.split('/').pop()
 if(table==='users') return Response.json({shop_id:"merchant",shops:{timezone:"Asia/Colombo"}})
 if(q.get("shop_id")!=="eq.merchant")throw Error("Missing merchant constraint")
 if(table==='orders'){
   if(fail || q.get('select').includes('customers(full_name)'))return Response.json({code:"42703",message:"missing column"},{status:400})
   assert.ok(q.get('or').includes(bounds.start))
   assert.ok(q.get('or').includes(bounds.end))
   assert.ok(q.get('or').includes("completed_at.is.null"))
   const offset=Number(q.get("offset"))
   return Response.json(records.slice(offset,offset+Number(q.get('limit'))))
 }
 if(table==="order_items" && q.has("order_id")){
  const ids=q.get("order_id").slice(4,-1).split(',')
  assert.ok(ids.length<=80)
  return Response.json(ids.map(id=>({order_id:id,product_id:'item',product_name:"Item",quantity:1,unit_price:100,total:100,cost_price:20,refunded_quantity:0})))
 }
 if(table==="products")return Response.json([{id:"item",stock_quantity:10,cost_price:20,selling_price:100}])
 return Response.json([])
}}})
db.auth.getUser=async()=>({data:{user:{id:"staff"}}})
async function report(name,branch=null){
 const source=readFileSync("app/api/reports/"+name+"/route.js","utf8").replace(/import [^;]+;/g,"").replace("export async","async")
 const scope={...sales,localProducts,getBranch:async()=>branch,createClient:()=>db,createAdminClient:()=>db,NextResponse:Response}
 const get=Function(...Object.keys(scope),source+";return GET")(...Object.values(scope))
 const result=await get(new Request("https://fixture.invalid?from=2026-12-27&to=2026-12-27"))
 return {status:result.status,...await result.json()}
}
const result=await report("sales")
assert.equal(result.status,200)
assert.equal(result.summary.totalOrders,1101)
assert.equal(result.summary.totalRevenue,110075)
assert.equal(result.summary.totalProfit,88055)
assert.equal(result.orders[0].order_number,"ORD-1100")
assert.equal(result.revenueChart.length,1)
assert.equal(result.revenueChart[0].date,"2026-12-27")
assert.equal((await report("customers")).summary.trackedRevenue,55000)
assert.equal((await report("profit-loss")).summary.netProfit,88055)
assert.equal((await report("inventory")).summary.totalValue,200)
const west=await report("inventory",{current:{is_default:false},stock:[{product_id:"item",quantity:3,price:150}]})
assert.equal(west.summary.totalValue,60)
assert.equal((await report("inventory",{current:{is_default:false}})).summary.totalValue,0)
fail=true
assert.equal((await report("sales")).status,500)
console.log("Report tests passed, including simulated query failure.")
