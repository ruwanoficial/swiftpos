"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL?.trim();

export async function loginWithPassword(formData) {
  const supabase = await createClient();

  const email = formData.get("email");
  const password = formData.get("password");

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  if (SUPER_ADMIN_EMAIL && email === SUPER_ADMIN_EMAIL) {
    redirect("/admin");
  }

  redirect("/dashboard");
}

export async function loginWithMagicLink(formData) {
  const supabase = await createClient();

  const email = formData.get("email");

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}
