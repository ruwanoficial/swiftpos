
import { Wallet as UiWallet, ShoppingBag as UiShoppingBag, Users as UiUsers, TriangleAlert as UiTriangleAlert, Monitor as UiMonitor, ClipboardList as UiClipboardList, Plus as UiPlus, User as UiUser } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils/format";
import Link from "next/link";

export const metadata = { title: "Dashboard" };

async function getStats(shopId) {
  const supabase = await createClient();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [ordersToday, revenueToday, totalCustomers, lowStock] =
    await Promise.all([
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("shop_id", shopId)
        .eq("status", "completed")
        .gte("completed_at", today.toISOString()),

      supabase
        .from("orders")
        .select("total")
        .eq("shop_id", shopId)
        .eq("status", "completed")
        .gte("completed_at", today.toISOString()),

      supabase
        .from("customers")
        .select("id", { count: "exact", head: true })
        .eq("shop_id", shopId),

      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("shop_id", shopId)
        .eq("track_stock", true)
        .eq("is_active", true)
        .lt("stock_quantity", 5),
    ]);

  const todayRevenue = (revenueToday.data ?? []).reduce(
    (sum, o) => sum + Number(o.total),
    0
  );

  return {
    ordersToday: ordersToday.count ?? 0,
    revenueToday: todayRevenue,
    totalCustomers: totalCustomers.count ?? 0,
    lowStock: lowStock.count ?? 0,
  };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("users")
    .select("shop_id, full_name")
    .eq("id", user.id)
    .single();

  const stats = await getStats(profile.shop_id);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          {greeting}, {profile.full_name.split(" ")[0]}
        </h1>
        <p className="text-gray-500 mt-1">Here&apos;s what&apos;s happening today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Today's Revenue"
          value={formatCurrency(stats.revenueToday)}
          icon={<UiWallet aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>}
          color="green"
        />
        <StatCard
          label="Orders Today"
          value={stats.ordersToday}
          icon={<UiShoppingBag aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>}
          color="blue"
        />
        <StatCard
          label="Total Customers"
          value={stats.totalCustomers}
          icon={<UiUsers aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>}
          color="purple"
        />
        <StatCard
          label="Low Stock Items"
          value={stats.lowStock}
          icon={<UiTriangleAlert aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>}
          color={stats.lowStock > 0 ? "red" : "gray"}
          href="/inventory"
        />
      </div>

      {/* Quick actions */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Quick actions
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <QuickAction href="/pos" icon={<UiMonitor aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} label="Open POS" />
          <QuickAction href="/orders" icon={<UiClipboardList aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} label="View Orders" />
          <QuickAction href="/products/new" icon={<UiPlus aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} label="Add Product" />
          <QuickAction href="/customers" icon={<UiUser aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} label="Customers" />
        </div>
      </div>

      {/* Recent orders */}
      <RecentOrdersSection shopId={profile.shop_id} />
    </div>
  );
}

async function RecentOrdersSection({ shopId }) {
  const supabase = await createClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("id, order_number, total, status, completed_at, customers(name)")
    .eq("shop_id", shopId)
    .order("completed_at", { ascending: false })
    .limit(5);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
          Recent orders
        </h2>
        <Link href="/orders" className="text-sm text-gray-600 hover:text-gray-900">
          View all →
        </Link>
      </div>

      {!orders?.length ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <p className="text-gray-400 text-sm">No orders yet. Open the POS to make your first sale.</p>
          <Link href="/pos" className="mt-3 inline-block text-sm font-medium text-gray-900 hover:underline">
            Open POS →
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-gray-900">{order.order_number}</p>
                <p className="text-xs text-gray-500">{order.customers?.name ?? "Walk-in"}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">{formatCurrency(order.total)}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  order.status === "completed" ? "bg-green-100 text-green-700" :
                  order.status === "refunded" ? "bg-red-100 text-red-700" :
                  "bg-gray-100 text-gray-600"
                }`}>
                  {order.status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon, color, href }) {
  const colors = {
    green: "bg-green-50 text-green-600",
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    red: "bg-red-50 text-red-600",
    gray: "bg-gray-100 text-gray-500",
  };

  const card = (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg mb-3 ${colors[color]}`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  );

  if (href) {
    return <Link href={href} className="block hover:shadow-sm transition-shadow">{card}</Link>;
  }
  return card;
}

function QuickAction({ href, icon, label }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 bg-white rounded-xl border border-gray-200 px-4 py-3 hover:shadow-sm hover:border-gray-300 transition-all text-sm font-medium text-gray-700"
    >
      <span className="text-xl">{icon}</span>
      {label}
    </Link>
  );
}
