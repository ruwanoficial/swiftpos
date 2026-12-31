import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  Globe,
  Store,
  Clock,
  ReceiptText,
  Users,
} from "lucide-react";
import { adminDb, loadShops } from "./data";
import { readPages } from "@/lib/utils/sales.mjs";
import { dateLabel, rupees } from "@/lib/adminDirectory.mjs";

export default async function Overview() {
  const db = await adminDb(),
    now = Date.now(),
    day = 86400000;
  const [shops, sales, payments, domains, users] = await Promise.all([
    loadShops(db, now),
    readPages(
      db
        .from("orders")
        .select("id,total,refund_amount")
        .in("status", ["completed", "partially_refunded"])
        .gte("completed_at", new Date(now - 30 * day).toISOString()),
    ),
    db
      .from("billing_transfers")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    db
      .from("domain_requests")
      .select("id", { count: "exact", head: true })
      .in("status", ["requested", "checking", "confirmed"]),
    db.from("users").select("id", { count: "exact", head: true }),
  ]);
  const paid = shops.filter((s) => s.paid),
    trials = shops.filter((s) => s.trial);
  const due = trials
    .filter((s) => Date.parse(s.ends) <= now + 3 * day)
    .sort((a, b) => Date.parse(a.ends) - Date.parse(b.ends));
  const revenue = paid.reduce((n, s) => n + s.price, 0);
  const volume = sales.reduce(
    (n, s) => n + Number(s.total) - Number(s.refund_amount || 0),
    0,
  );
  const metrics = [
    [
      "Total shops",
      shops.length,
      "/admin/shops",
      "Websites enabled · " + shops.filter((s) => s.storefront_enabled).length,
    ],
    [
      "Monthly recurring revenue",
      rupees(revenue),
      "/admin/billing",
      paid.length + (paid.length === 1 ? " paid shop" : " paid shops"),
    ],
    [
      "Sales · last 30 days",
      rupees(volume),
      "/admin/stats",
      "Net of refunds",
    ],
    [
      "Active trials",
      trials.length,
      "/admin/shops?filter=trials",
      due.length + " ending within 72 hours",
    ],
  ];
  return (
    <main className="ops p-4 sm:p-8 max-w-6xl mx-auto">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1>Platform overview</h1>
          <p className="ops-caption">{dateLabel(now)} · Sri Lanka</p>
        </div>
        <Link
          href="/admin/visitors"
          className="inline-flex gap-2 items-center px-4 py-3 bg-blue-700 text-white rounded-xl font-semibold"
        >
          Website visitors <ArrowRight size={16} />
        </Link>
      </header>
      <div className="ops-metrics overview-kpis">
        {metrics.map(([title, value, path, detail]) => (
          <Link key={title} href={path}>
            <span>{title}</span>
            <strong>{value}</strong>
            <small>{detail}</small>
          </Link>
        ))}
      </div>
      <div className="overview-columns">
        <section className="ops-list">
          <header>
            <h2>Recent shops</h2>
            <Link href="/admin/shops">View all</Link>
          </header>
          {shops.slice(0, 7).map((s) => (
            <Link
              className="overview-row"
              key={s.id}
              href={"/admin/shops/" + s.id}
            >
              <span className="ops-icon">
                <Store size={17} />
              </span>
              <span>
                <b>{s.name}</b>
                <small>
                  {dateLabel(s.created_at)} · {s.slug}
                </small>
              </span>
              <span className="ops-state capitalize" data-state={s.status}>
                {s.plan} · {s.status.replace("_", " ")}
              </span>
              <ChevronRight size={15} />
            </Link>
          ))}
          {!shops.length && (
            <p className="ops-empty">New shops will appear here.</p>
          )}
        </section>
        <div className="space-y-4">
          <section className="ops-list">
            <header>
              <h2>Management</h2>
            </header>
            {[
              [
                ReceiptText,
                "Pending payments",
                payments,
                "/admin/billing?view=pending",
              ],
              [
                Globe,
                "Domains needing action",
                domains,
                "/admin/domains?view=action",
              ],
              [Users, "User accounts", users, "/admin/users"],
            ].map(([Icon, name, result, path]) => (
              <Link className="overview-row" key={name} href={path}>
                <Icon size={17} />
                <span>{name}</span>
                <b>{result.count ?? "Unavailable"}</b>
                <ChevronRight size={15} />
              </Link>
            ))}
          </section>
          <section className="ops-list">
            <header>
              <h2>Trials ending soon</h2>
              <Link href="/admin/shops?filter=trials">All trials</Link>
            </header>
            {due.slice(0, 4).map((s) => (
              <Link
                className="overview-row"
                key={s.id}
                href={"/admin/shops/" + s.id}
              >
                <Clock size={16} />
                <span>{s.name}</span>
                <b>{Math.ceil((Date.parse(s.ends) - now) / 3600000)}h left</b>
              </Link>
            ))}
            {!due.length && (
              <p className="ops-empty">No trials end in the next 72 hours.</p>
            )}
          </section>
          <section className="ops-list">
            <header>
              <h2>Active plans</h2>
            </header>
            {["trial", "starter", "pro", "enterprise"].map((plan) => {
              const n = shops.filter(
                (s) => s.status === "active" && s.plan === plan,
              ).length;
              return (
                <div className="plan-line" key={plan}>
                  <span className="capitalize">{plan}</span>
                  <div>
                    <i
                      style={{
                        width:
                          (100 * n) / Math.max(1, paid.length + trials.length) +
                          "%",
                      }}
                    />
                  </div>
                  <b>{n}</b>
                </div>
              );
            })}
          </section>
        </div>
      </div>
    </main>
  );
}
