import { redirect } from "next/navigation";

// PayHere redirects customer back here after payment
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get("order_id");
  // Redirect to a confirmation-like page — storefront checkout success
  redirect(`/api/payhere/status?order_id=${orderId}`);
}
