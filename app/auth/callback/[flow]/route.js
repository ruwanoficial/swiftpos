import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function GET(request, { params }) {
  const { flow } = await params;
  const destination = {
    login: "/dashboard",
    signup: "/onboarding",
    recovery: "/update-password",
  };
  if (!Object.hasOwn(destination, flow)) redirect("/login?link=expired");
  const query = new URL(request.url).searchParams;
  const code = query.get("code");
  const token_hash = query.get("token_hash");
  const client = await createClient();
  let result;
  if (code) result = await client.auth.exchangeCodeForSession(code);
  else if (token_hash)
    result = await client.auth.verifyOtp({
      token_hash,
      type: flow === "login" ? "magiclink" : flow,
    });
  if (!result?.data?.session || result.error) redirect("/login?link=expired");
  redirect(destination[flow]);
}
