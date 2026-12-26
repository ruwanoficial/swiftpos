"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL?.trim();

export async function loginWithPassword(formData) {
  const supabase = await createClient();

  const email = formData.get("email");
  const password = formData.get("password");

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  if (SUPER_ADMIN_EMAIL && data.user?.email === SUPER_ADMIN_EMAIL) {
    redirect("/admin");
  }

  redirect("/dashboard");
}

export async function loginWithMagicLink(formData) {
  const supabase = await createClient();
  const headersList = await headers();

  const email = formData.get("email");
  const origin = headersList.get("origin") ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}/dashboard`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}
