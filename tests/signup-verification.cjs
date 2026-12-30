const {PGlite}=require("@electric-sql/pglite")
const fs=require("node:fs"),assert=require("node:assert/strict"),crypto=require("node:crypto")
const {z}=require("zod")
async function run(){
 const db=new PGlite()
 await db.exec("create role anon; create role authenticated; create role service_role")
 const sql=fs.readFileSync("database/migrations/phase23_signup_verification.sql","utf8")
 await db.exec(sql);await db.exec(sql)
 let code,created=0,domain="www.ceylonra.com",valid=true
 const admin={
 from(){return this},select(){return this},eq(){return this},single(){return {data:{id:"shop"}}},
 async rpc(name,params){
 const args=Object.values(params)
 const r=await db.query("select public."+name+"("+args.map((_,i)=>"$"+(i+1)).join(",")+") as ok",args)
 return {data:r.rows[0].ok}
 },
 auth:{admin:{createUser(input){assert(input.email_confirm);created++;return {data:{user:{id:"verified",email_confirmed_at:"now"}}}}}}
 }
 const src=fs.readFileSync("lib/signup.js","utf8").replace(/^import .*$/gm,"").replaceAll("export ","")
 const {issueCode,createVerifiedAccount}=new Function("createHash","randomBytes","randomInt","headers","createAdminClient","message","sendEmail","PLATFORM_HOST","z","process","fetch",src+";return {issueCode,createVerifiedAccount}")(crypto.createHash,crypto.randomBytes,crypto.randomInt,()=>({get:()=>"127.0.0.1"}),()=>admin,m=>m,m=>{code=m.rows[0][1];return {data:{id:"test"}}},"ceylonra.com",z,{env:{RESEND_API_KEY:"fixture",TURNSTILE_SECRET_KEY:"fixture",NEXT_PUBLIC_TURNSTILE_SITE_KEY:"fixture"}},async()=>({ok:true,json:()=>({success:valid,hostname:domain,action:"shop_signup"})}))
 const email="test@example.org",shop="01234567-1111-4222-8444-111111111111"
 const request=(e=email)=>issueCode(e,null,"fixture")
 const check=(nonce,val=code,e=email,shopId=null)=>createVerifiedAccount(e,"example-only",shopId,nonce,val)
 assert((await issueCode(email,null,"")).error)
 valid=false;assert((await request()).error)
 valid=true;domain="other.test";assert((await request()).error)
 domain="www.ceylonra.com"
 const rpc=admin.rpc
 admin.rpc=async()=>({error:{code:"PGRST202"}})
 assert.match((await request()).error,/SIGNUP-DB/)
 assert.equal(code,undefined)
 admin.rpc=rpc
 const {nonce}=await request()
 assert(nonce&&code)
 assert((await request()).error)
 assert((await check(nonce,code,"different@example.org")).error)
 assert((await check(nonce,code,email,shop)).error)
 assert.equal(created,0)
 assert((await check(nonce)).user)
 assert((await check(nonce)).error)
 const second="second@example.org", locked=await request(second)
 for(let i=0;i<5;i++)assert((await check(locked.nonce,"000000",second)).error)
 assert((await check(locked.nonce,code,second)).error)
 const third="third@example.org",expired=await request(third)
 await db.exec("update signup_checks set issued_at=now()-interval '11 minutes'")
 assert((await check(expired.nonce,code,third)).error)
 const buyer=await issueCode(email,shop,null)
 assert((await check(buyer.nonce)).error)
 assert((await check(buyer.nonce,code,email,shop)).user)
 assert.equal(created,2)
 for(const [kind,reason] of [["email_exists","existing"],["weak_password","password"],["unexpected_failure","auth"]]){
 const addr=kind+"@example.org"
 const sent=await request(addr)
 admin.auth.admin.createUser=()=>({error:{code:kind,status:422}})
 const result=await check(sent.nonce,code,addr)
 assert.equal(result.reason,reason)
 assert.equal(result.codeUsed,true)
 assert.match((await check(sent.nonce,code,addr)).error,/incorrect or expired/)
 }
 await db.exec("set role anon")
 await assert.rejects(db.query("select * from signup_checks"),/permission denied/)
 await assert.rejects(db.query("select public.finish_signup_check('x','y','z')"),/permission denied/)
 await db.close()
 console.log("Managed check, hostname, cooldown, expiry, replay, attempts, scope and database permissions passed")
}
run().catch(e=>{console.error(e.message);process.exit(1)})
