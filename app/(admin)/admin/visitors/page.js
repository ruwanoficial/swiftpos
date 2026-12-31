import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import { localDay, pages } from "@/lib/visitors.mjs";
import Link from "next/link";
import { Activity, Users, Eye, RefreshCw } from "lucide-react";

function Ranking({ title, counts, total }) {
  const rows = Object.entries(counts || {}).sort((a, b) => b[1] - a[1]);
  return (
    <section>
      <h2>{title}</h2>
      {!rows.length && <p>No views yet</p>}
      {rows.map(([key, value]) => (
        <div className="rank" key={key}>
          <span>{pages[key] || key}</span>
          <strong>{value.toLocaleString()}</strong>
          <div>
            <i style={{ width: (value / total) * 100 + "%" }} />
          </div>
        </div>
      ))}
    </section>
  );
}
export default async function Visitors({ searchParams }) {
  const {
    data: { user },
  } = await (await createClient()).auth.getUser();
  if (!user?.email || user.email !== process.env.SUPER_ADMIN_EMAIL?.trim())
    redirect("/login");
  const days = (await searchParams).days === "30" ? 30 : 7;
  const { data, error } = await createAdminClient().rpc("platform_traffic", {
    p_days: days,
  });
  const now = Date.now();
  const series = Array.from({ length: days }, (_, i) => {
    const day = localDay(now - (days - 1 - i) * 86400000);
    return { day, visitors: 0, views: 0, ...data?.daily?.[day] };
  });
  const today = series.at(-1);
  const max = Math.max(1, ...series.map((d) => d.visitors));
  const total = series.reduce((s, d) => s + d.views, 0);
  const stamp = new Date(now).toLocaleTimeString("en-GB", {
    timeZone: "Asia/Colombo",
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <main className="traffic p-4 sm:p-8 max-w-6xl mx-auto">
      <header className="flex justify-between flex-wrap items-center gap-4">
        <div>
          <h1>Website visitors</h1>
          <p>ceylonra.com · Updated at {stamp} Sri Lanka time</p>
        </div>
        <div className="ranges">
          {[7, 30].map((n) => (
            <Link
              key={n}
              aria-current={n === days ? "page" : undefined}
              href={"/admin/visitors?days=" + n}
            >
              {n} days
            </Link>
          ))}
          <a aria-label="Refresh traffic" href={"/admin/visitors?days=" + days}>
            <RefreshCw size={16} />
          </a>
        </div>
      </header>
      {error ? (
        <section role="alert">
          {["PGRST202", "42P01", "42883"].includes(error.code)
            ? "Run database/migrations/phase25_visitors.sql in Supabase to enable visitor reports."
            : "Traffic data could not be loaded. Refresh to try again."}
        </section>
      ) : (
        <>
          <div className="traffic-grid">
            {[
              [Users, "Visitors today", today.visitors],
              [Activity, "Active in last 5 minutes", data.recent],
              [Eye, "Page views · " + days + " days", total],
            ].map(([Icon, label, n]) => (
              <section key={label}>
                <Icon className="float-right text-blue-700" size={21} />
                <p>{label}</p>
                <b className="text-3xl">{n.toLocaleString()}</b>
              </section>
            ))}
          </div>
          <section>
            <h2>Daily visitors</h2>
            <p>
              Each browser counts once per day. A returning visitor counts again
              the next day.
            </p>
            {total ? (
              <>
                <div className="bars">
                  {series.map(({ day, visitors, views }, i) => (
                    <div
                      key={day}
                      tabIndex={0}
                      aria-label={
                        day + ", " + visitors + " visitors, " + views + " views"
                      }
                    >
                      <i style={{ height: (visitors / max) * 100 + "%" }} />
                      <span
                        style={{
                          left: i < days / 3 ? 0 : "auto",
                          right: i > (days * 2) / 3 ? 0 : "auto",
                        }}
                      >
                        {day.slice(5)} · {visitors} visitors · {views} views
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-xs mt-2">
                  {series.map(({ day }, i) =>
                    days === 7 || i % 6 === 0 || i === 29 ? (
                      <span key={day}>
                        {day.slice(8)}/{day.slice(5, 7)}
                      </span>
                    ) : null,
                  )}
                </div>
              </>
            ) : (
              <p className="py-12 text-center">
                No views recorded yet. The chart will appear after the first
                public visit.
              </p>
            )}
          </section>
          <div className="traffic-grid">
            <Ranking title="Page views" counts={data.pages} total={total} />
            <Ranking
              title="Views by device"
              counts={data.devices}
              total={total}
            />
            <Ranking
              title="Views by source"
              counts={data.sources}
              total={total}
            />
          </div>
          <p>
            Includes home, about, contact, hardware and registration pages.
            Excludes shop websites and dashboards. Sources reflect the first
            referral to each page per browser each day. Privacy settings can
            reduce the counts.
          </p>
        </>
      )}
    </main>
  );
}
