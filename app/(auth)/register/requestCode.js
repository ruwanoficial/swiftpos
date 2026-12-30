"use server";
import { issueCode } from "@/lib/signup";
export async function requestSignupCode(email, shopId, token) {
  try {
    return await issueCode(email, shopId, token);
  } catch {
    return { error: "Verification service unavailable. Please retry." };
  }
}
