import "server-only";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

// Never use the register's auth cookie for storefront customers.
export function buyerClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    },
  );
}
export async function currentBuyer(id) {
  const token = (await cookies()).get("buyer-" + id)?.value;
  if (!token) return null;
  const {
    data: { user },
    error,
  } = await buyerClient().auth.getUser(token);
  return error || !user?.email || !user.email_confirmed_at ? null : user;
}
