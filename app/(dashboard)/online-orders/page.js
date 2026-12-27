import Pickups from "./Pickups";
import { createClient } from "@/lib/supabase/server";
import { OnlineInbox } from "./Inbox";

export const metadata = { title: "Online Orders" };
export default async function OnlineOrders({ searchParams }) {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return null;
  const { data: profile } = await db
    .from("users")
    .select("shop_id,role,shops(currency,theme_settings)")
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
  if(params.tab==="pickup"||(!params.tab&&profile.shops?.theme_settings?.freshmart?.pickup&&profile.shops?.theme_settings?.template==="freshmart"))return <Pickups/>;
  const page = Math.max(1, parseInt(params.page, 10) || 1);
  const start = (page - 1) * 30;
  const filters = {
    all: (q) => q,
    review: (q) =>
      q.eq("status", "pending").not("slip_received_at", "is", null),
    unpaid: (q) => q.eq("status", "pending").is("slip_received_at", null),
    confirmed: (q) => q.eq("status", "confirmed"),
    preparing: (q) => q.eq("status", "preparing"),
    packing: (q) => q.in("status", ["confirmed", "preparing"]),
    ready: (q) => q.eq("status", "ready"),
    shipped: (q) => q.eq("status", "shipped"),
    delivered: (q) => q.eq("status", "delivered"),
    cancelled: (q) => q.eq("status", "cancelled"),
    enquiries: (q) => q,
  };
  const tab = Object.hasOwn(filters, params.tab) ? String(params.tab) : "all";
  const questions = tab === "enquiries";
  const term = String(params.q || "")
    .trim()
    .slice(0, 80);
  const query = term.replace(/[^\p{L}\p{N} +@.-]/gu, "").trim();
  const base = (key, head = false) =>
    filters[key](
      db
        .from(
          key === "enquiries" ? "storefront_enquiries" : "storefront_orders",
        )
        .select(head ? "id" : "*", { count: "exact", head })
        .eq("shop_id", id),
    );
  let rows = base(tab);
  if (query) {
    const fields = questions
      ? ["name", "phone", "company"]
      : [
          "order_number",
          "customer_name",
          "customer_phone",
          "customer_email",
          "tracking_number",
        ];
    rows = rows.or(
      fields.map((field) => field + '.ilike."*' + query + '*"').join(","),
    );
  } else if (term) rows = rows.limit(0).is("id", null);
  const [result, ...metrics] = await Promise.all([
    rows
      .order("created_at", { ascending: false })
      .order("id")
      .range(start, start + 29),
    ...["review", "packing", "ready", "shipped"].map((k) => base(k, true)),
  ]);
  if (result.error)
    return (
      <p role="alert" className="p-6">
        Unable to load this list. Check storefront setup and refresh.
      </p>
    );
  return (
    <OnlineInbox
      key={JSON.stringify([page, tab, term])}
      orders={questions ? [] : result.data}
      enquiries={questions ? result.data : []}
      shop={{ id, currency: profile.shops?.currency || "LKR" }}
      tab={tab}
      term={term}
      page={page}
      count={result.count ?? result.data.length}
      metrics={metrics.map((m) => m.count)}
    />
  );
}
