import { createAdminClient } from "@/lib/supabase/admin";
import { formatCurrency } from "@/lib/utils/format";
import { format, subDays, eachDayOfInterval } from "date-fns";

export const metadata = { title: "Analytics — Admin" };

export default async function AdminStatsPage() {
  const admin = createAdminClient();
  const last30 = subDays(new Date(), 30).toISOString();
  const last7  = subDays(new Date(), 7).toISOString();

  const [
    { data: orders30 },
    { data: newShops30 },
    { data: sfOrders30 },
  ] = await Promise.all([
    admin.from("orders").select("id, total, shop_id, completed_at").gte("completed_at", last30).eq("status", "completed"),
    admin.from("shops").select("id, name, created_at").gte("created_at", last30).order("created_at", { ascending: false }),
    admin.from("storefront_orders").select("id, total, created_at").gte("created_at", last30),
  ]);

  // Build 30-day chart: daily GMV
  const days = eachDayOfInterval({ start: subDays(new Date(), 29), end: new Date() });
  const chartData = days.map(day => {
    const label = format(day, "MMM d");
    const dayStr = format(day, "yyyy-MM-dd");
    const gmv = (orders30 ?? [])
      .filter(o => format(new Date(o.completed_at), "yyyy-MM-dd") === dayStr)
      .reduce((s, o) => s + Number(o.total), 0);
    return { label, gmv };
  });

  const totalGmv30 = orders30?.reduce((s, o) => s + Number(o.total), 0) ?? 0;
  const totalSfGmv30 = sfOrders30?.reduce((s, o) => s + Number(o.total), 0) ?? 0;

  // Unique shops that made sales
  const shopsWithSales = new Set(orders30?.map(o => o.shop_id)).size;

  const maxGmv = Math.max(...chartData.map(d => d.gmv), 1);

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="text-sm text-slate-600 mt-0.5">Platform-wide metrics · last 30 days</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "POS GMV (30d)", value: formatCurrency(totalGmv30) },
          { label: "Online GMV (30d)", value: formatCurrency(totalSfGmv30) },
          { label: "POS Orders (30d)", value: (orders30?.length ?? 0).toLocaleString() },
          { label: "Active Shops (30d)", value: shopsWithSales },
        ].map(k => (
          <div key={k.label} className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-2xl font-bold text-slate-900">{k.value}</p>
            <p className="text-xs text-slate-600 mt-0.5">{k.label}</p>
          </div>
        ))}
      </div>

      {/* 30-day GMV chart */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
        <h2 className="text-sm font-bold text-slate-900 mb-4">Daily GMV — Last 30 Days</h2>
        <div className="flex items-end gap-1 h-32">
          {chartData.map(d => (
            <div key={d.label} className="flex-1 flex flex-col items-center gap-1 group">
              <div className="w-full relative" style={{ height: "112px" }}>
                <div
                  className="absolute bottom-0 w-full bg-blue-500 rounded-t-sm hover:bg-blue-400 transition-colors"
                  style={{ height: `${Math.max((d.gmv / maxGmv) * 100, 1)}%` }}
                  title={`${d.label}: ${formatCurrency(d.gmv)}`}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-[10px] text-slate-600">{chartData[0]?.label}</span>
          <span className="text-[10px] text-slate-600">{chartData[chartData.length - 1]?.label}</span>
        </div>
      </div>

      {/* New shops */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">New Shops · Last 30 Days ({newShops30?.length ?? 0})</h2>
        </div>
        {(newShops30?.length ?? 0) === 0 ? (
          <div className="px-6 py-8 text-center text-slate-600 text-sm">No new shops this period</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {(newShops30 ?? []).map(shop => (
              <div key={shop.id} className="flex items-center justify-between px-6 py-3">
                <p className="text-sm font-medium text-slate-900">{shop.name}</p>
                <p className="text-xs text-slate-600">{format(new Date(shop.created_at), "MMM d, yyyy")}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
