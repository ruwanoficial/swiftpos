import { redirect } from "next/navigation";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get("order_id");
  // On cancel, just redirect back (client handles this via polling)
  redirect("/");
}
