"use server";

import {later} from "@/lib/email/events"
import {sendEmail,platformUrl} from "@/lib/email/send"
import {message} from "@/lib/email/templates/message.mjs"
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PLATFORM_HOST } from "@/lib/utils/domains.mjs";
import { headers } from "next/headers";

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL?.trim();

export async function loginWithPassword(formData) {
  const supabase = await createClient();

  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const password = formData.get("password");

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      error: error.message,
      unconfirmed: error.code === "email_not_confirmed",
    };
  }

  if (!data.session || !data.user)
    return { error: "Sign-in did not finish. Please try again." };
  if(!data.user.email_confirmed_at){await supabase.auth.signOut({scope:"local"});return {error:"Confirm your email before signing in.",unconfirmed:true}}
  if(data.user.email)later(()=>sendEmail({to:data.user.email,...message({title:"New sign-in",body:"Your account was accessed using your password. If this was you, no action is needed. Otherwise, reset your password now.",rows:[["Sri Lanka time",new Date().toLocaleString("en-GB",{timeZone:"Asia/Colombo"})]],url:platformUrl+"/forgot-password",label:"Reset password"})}))
  if (SUPER_ADMIN_EMAIL && data.user?.email === SUPER_ADMIN_EMAIL) {
    redirect("/admin");
  }

  if(formData.get("view")==="mobile"){
    const {data:profile}=await supabase.from("users").select("role,shop_id,is_active").eq("id",data.user.id).maybeSingle();
    if(profile?.shop_id && profile.role==="owner" && profile.is_active)redirect("/app");
  }
  redirect("/dashboard");
}

export async function loginWithMagicLink(formData) {
  const supabase = await createClient();
  const headersList = await headers();

  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const origin = headersList.get("origin") ?? "https://" + PLATFORM_HOST;

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: `${origin}/auth/callback/login`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function resendConfirmation(formData) {
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  if (!email) return { error: "Enter the email you registered with." };
  const client = await createClient();
  const origin = (await headers()).get("origin") || "https://" + PLATFORM_HOST;
  const { error } = await client.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: origin + "/auth/callback/signup" },
  });
  return error ? { error: error.message } : { success: true };
}
