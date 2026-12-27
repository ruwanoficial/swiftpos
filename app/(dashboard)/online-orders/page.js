import { createClient } from "@/lib/supabase/server";
import { OnlineInbox } from "@/components/storefront/newline/Editor";
import Link from "next/link";
export const metadata = { title: "Online Orders" };
export default async function OnlineOrders({ searchParams }) {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return null;
  const { data: profile } = await db
    .from("users")
    .select("shop_id,role,shops(currency)")
    .eq("id", user.id)
    .eq("is_active", true)
    .single();
  if (!profile?.shop_id || !["owner", "manager"].includes(profile.role))
    return (
      <p className="p-6">
        Ask the shop owner or manager to review online orders.
      </p>
    );
  const id = profile.shop_id;
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page, 10) || 1);
  const start = (page - 1) * 30;
  const [orders, enquiries] = await Promise.all(
    ["storefront_orders", "storefront_enquiries"].map((table) =>
      db
        .from(table)
        .select("*", { count: "exact" })
        .eq("shop_id", id)
        .order("created_at", { ascending: false })
        .order("id")
        .range(start, start + 29),
    ),
  );
  if (orders.error || enquiries.error)
    return (
      <p role="alert" className="p-6">
        Could not load online orders. Check storefront setup and refresh.
      </p>
    );
  return (
    <main className="mx-auto max-w-5xl p-4 md:p-8 space-y-5">
      <header className="flex flex-wrap justify-between gap-3 items-center">
        <h1 className="text-2xl font-bold">Online Orders</h1>
        <Link
          className="text-violet-600 dark:text-violet-300"
          href="/settings?tab=storefront"
        >
          Storefront settings
        </Link>
      </header>
      <p className="text-sm">
        Check the transfer in your bank before confirming. Collect only the
        product total. The buyer pays the courier separately.
      </p>
      <OnlineInbox
        key={page}
        orders={orders.data}
        enquiries={enquiries.data}
        shop={{ id, currency: profile.shops?.currency || "LKR" }}
      />
      <nav className="flex gap-6">
        {page > 1 && <Link href={"?page=" + (page - 1)}>Previous</Link>}
        {Math.max(orders.count, enquiries.count) > start + 30 && (
          <Link href={"?page=" + (page + 1)}>Next</Link>
        )}
      </nav>
    </main>
  );
}
