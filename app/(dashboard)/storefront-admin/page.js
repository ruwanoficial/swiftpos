import { redirect } from "next/navigation";
export default async function LegacyStorefront({ searchParams }) {
  redirect(
    (await searchParams)?.tab === "orders"
      ? "/online-orders"
      : "/settings?tab=storefront",
  );
}
