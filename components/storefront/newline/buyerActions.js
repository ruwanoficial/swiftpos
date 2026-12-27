"use server";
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
        .max(128),
    })
    .safeParse(form);
  if (!request.success || !["login", "register"].includes(mode))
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
  const { data, error } =
    mode === "register"
      ? await auth.signUp(request.data)
      : await auth.signInWithPassword(request.data);
  if (error)
    return {
      error:
        error.status === 429
          ? "Please wait before trying again."
          : mode === "register"
            ? "Could not create an account. Try signing in if already registered."
            : "Check your email and password, and confirm your email if required.",
    };
  if (!data.session)
    return {
      message:
        "Check your email for a confirmation link, then return here to sign in.",
    };
  jar.set(name, data.session.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: data.session.expires_in,
  });
  return { ok: true };
}
