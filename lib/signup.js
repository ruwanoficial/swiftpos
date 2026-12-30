import "server-only"
import {createHash,randomBytes,randomInt} from "node:crypto"
import {headers} from "next/headers"
import {createAdminClient} from "@/lib/supabase/admin"
import {message} from "@/lib/email/templates/message.mjs"
import {sendEmail} from "@/lib/email/send"
import {PLATFORM_HOST} from "@/lib/utils/domains.mjs"
import {z} from "zod"

const hash=(...values)=>createHash("sha256").update(JSON.stringify(values)).digest("hex")
const busy={error:"Verification is unavailable. Please try later or contact Ceylonra."}
const invalid={error:"That code is incorrect or expired. Use your latest email or request another code."}

function databaseFailure(stage,error){
 const missing=["PGRST202","42883","42P01"].includes(error.code)
 console.error("[signup]",stage,error.code||"database error",missing?"Check phase23_signup_verification.sql":"")
 return missing?{error:"Email verification setup is incomplete. Please contact Ceylonra and mention SIGNUP-DB."}:busy
}

async function human(token,ip){
 const secret=process.env.TURNSTILE_SECRET_KEY
 if(!secret||!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)return false
 if(typeof token!=="string"||!token||token.length>2048)return false
 const res=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{
 method:"POST",body:new URLSearchParams({secret,response:token,...(ip?{remoteip:ip}:{})}),signal:AbortSignal.timeout(8000)})
 if(!res.ok)return false
 const result=await res.json()
 const hosts=[PLATFORM_HOST,"www."+PLATFORM_HOST,...(process.env.TURNSTILE_HOSTNAMES||"").split(",").map(s=>s.trim()).filter(Boolean)]
 return result.success===true&&result.action==="shop_signup"&&hosts.includes(result.hostname)
}

export async function issueCode(raw,shopId,token){
 const email=String(raw||"").trim().toLowerCase()
 if(!z.string().email().max(254).safeParse(email).success)return {error:"Enter a valid email address."}
 if(!process.env.RESEND_API_KEY?.trim()){
 console.error("[signup] Missing RESEND_API_KEY")
 return {error:"Email delivery is unavailable. Please contact Ceylonra and mention SIGNUP-MAIL."}
 }
 const db=createAdminClient()
 const h=await headers()
 const ip=h.get("x-vercel-forwarded-for")?.split(",")[0].trim()||h.get("x-real-ip")||""
 let scope="owner"
 if(shopId!=null){
 if(!z.string().uuid().safeParse(shopId).success)return busy
 const {data}=await db.from("shops").select("id").eq("id",shopId).eq("storefront_enabled",true).eq("storefront_theme","newline").single()
 if(!data)return busy
 scope="buyer:"+shopId
 }else if(!await human(token,ip))return {error:"The security check could not be completed. Refresh it and try again."}
 const code=String(randomInt(100000,1000000))
 const nonce=randomBytes(24).toString("hex")
 const {data,error}=await db.rpc("start_signup_check",{p_challenge:hash(nonce),p_recipient:hash(email),p_network:hash(ip||"unknown"),p_proof:hash(nonce,scope,email,code)})
 if(error)return databaseFailure("start_signup_check",error)
 if(data!==true)return {error:"Please wait a minute before requesting another code. If you’ve tried several times, try again in an hour."}
 const mail=await sendEmail({to:email,...message({section:"Account security",title:"Verify your email",body:"Enter this code on the "+(shopId?"shop account":"Ceylonra registration")+" page within 10 minutes. Never share it. If you didn’t request this code, ignore this message.",otp:code})})
 return mail?.data?.id&&!mail.error?{nonce}:{error:"We couldn’t send your code. Check your address and retry in a minute."}
}

export async function createVerifiedAccount(email,password,shopId,nonce,code,fullName){
 if(typeof nonce!=="string"||!/^[a-f0-9]{48}$/.test(nonce)||typeof code!=="string"||!/^\d{6}$/.test(code))return invalid
 const db=createAdminClient()
 const scope=shopId?"buyer:"+shopId:"owner"
 const {data:ok,error}=await db.rpc("finish_signup_check",{p_challenge:hash(nonce),p_recipient:hash(email),p_proof:hash(nonce,scope,email,code)})
 if(error)return databaseFailure("finish_signup_check",error)
 if(ok!==true)return invalid
 const failure=(reason,error)=>({reason,error,codeUsed:true})
 try {
 const {data,error:failed}=await db.auth.admin.createUser({email,password,email_confirm:true,...(fullName?{user_metadata:{full_name:fullName}}:{})})
 if(!failed&&data?.user?.id&&data.user.email_confirmed_at)return {user:data.user}
 const kind=failed?.code
 console.error("[signup] createUser",kind||"no_confirmed_user",failed?.status)
 if(["email_exists","user_already_exists"].includes(kind)||/already (been )?registered/i.test(failed?.message||""))
 return failure("existing","This email already has a login. Sign in or reset your password. If your previous shop was deleted, contact Ceylonra support.")
 if(kind==="weak_password"||/password/i.test(failed?.message||""))
 return failure("password","Your email code was correct. Choose a stronger password and request a new code.")
 if(failed?.status===429)return failure("limit","Too many registration attempts. Wait a few minutes before requesting a new code.")
 if(!failed&&data?.user?.id)return failure("confirmation","Your account was created but confirmation failed. Contact support and mention SIGNUP-CONFIRM.")
 } catch {
 console.error("[signup] createUser connection failed")
 }
 return failure("auth","Your code was correct, but the login service could not finish registration. Contact support and mention SIGNUP-AUTH.")
}
