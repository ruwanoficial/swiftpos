"use server";
import { createVerifiedAccount } from "@/lib/signup";
import { shopNotice } from "@/lib/email/events";
import { PLATFORM_URL } from "@/lib/utils/domains.mjs";
import { cookies } from "next/headers";
import { z } from "zod";
import { buyerClient } from "./buyer";
import { createAdminClient } from "@/lib/supabase/admin";

export async function buyerSession(shopId, mode, form) {
  if (!z.string().uuid().safeParse(shopId).success)
    return { error: "Invalid shop." };
  const jar = await cookies();
  const name = "buyer-" + shopId;
  if (mode === "logout") {
    jar.delete(name);
    return { ok: true };
  }
  const request = z
    .object({
      email: z.string().trim().email().max(254),
      password: z
        .string()
        .min(mode === "register" ? 8 : 1)
        .max(128)
        .optional(),
    })
    .safeParse(form);
  if (
    !request.success ||
    !["login", "register", "recover", "reset", "verify"].includes(mode) ||
    (["login", "register"].includes(mode) && !request.data.password)
  )
    return { error: "Enter a valid email and password." };
  const { data: shop } = await createAdminClient()
    .from("shops")
    .select("id")
    .eq("id", shopId)
    .eq("storefront_enabled", true)
    .eq("storefront_theme", "newline")
    .single();
  if (!shop) return { error: "Shop unavailable." };
  const { auth } = buyerClient();
  const redirectTo = PLATFORM_URL + "/auth/buyer";
  const email = request.data.email.toLowerCase();
  if (mode === "recover") {
    const { error } = await auth.resetPasswordForEmail(email, { redirectTo });
    if (error?.status === 429)
      return { error: "Wait before requesting another code." };
    return {
      message: "If the account exists, check your inbox for a recovery code.",
    };
  }
  if (mode === "verify" || mode === "reset") {
    if (
      !/^\d{6,10}$/.test(form.token || "") ||
      (mode === "reset" && (request.data.password?.length || 0) < 8)
    )
      return { error: "Check the email code and password length." };
    const { data: verified, error } = await auth.verifyOtp({
      email,
      token: form.token,
      type: mode === "reset" ? "recovery" : "signup",
    });
    if (error || !verified?.session)
      return { error: "This code is invalid or expired." };
    if (mode === "reset") {
      const { error } = await auth.updateUser({
        password: request.data.password,
      });
      if (error)
        return {
          error:
            "Could not save your password. Request a fresh code and try a different password.",
        };
    }
    if (mode === "verify") shopNotice(shopId, "registered", verified.user.id);
    await auth.signOut({ scope: "local" });
    return {
      done: true,
      message:
        mode === "reset"
          ? "Password updated. Sign in with your new password."
          : "Email confirmed. You can sign in now.",
    };
  }
  if (mode === "register") {
    const verified = await createVerifiedAccount(
      email,
      request.data.password,
      shopId,
      form.signupNonce,
      form.signupCode,
    );
    if (verified.error) return verified;
  }
  const { data, error } = await auth.signInWithPassword({
    ...request.data,
    email,
  });
  if (error)
    return {
      error:
        error.status === 429
          ? "Please wait before trying again."
          : mode === "register"
            ? "Could not create an account. Try signing in if already registered."
            : "Check your email and password, and confirm your email if required.",
    };
  if (!data.session || !data.user?.email_confirmed_at)
    return {
      message:
        "Check your inbox. If you received a code, choose Confirm email below.",
    };
  if (mode === "register") shopNotice(shopId, "registered", data.user.id);
  jar.set(name, data.session.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: data.session.expires_in,
  });
  return { ok: true };
}
