"use client";
import { useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  ReceiptText,
  Landmark,
  CirclePlus,
  Search,
  ChevronRight,
} from "lucide-react";
import Transfers from "@/components/billing/Transfers";
const tabs = [
  ["plans", "Subscriptions", CreditCard],
  ["payments", "Payments", ReceiptText],
  ["manual", "Record payment", CirclePlus],
  ["bank", "Bank details", Landmark],
];
const amount = (n) => "Rs. " + Number(n).toLocaleString("en-US");
const end = (s) =>
  s.plan === "trial" ? s.trial_ends_at : s.current_period_end;
function state(s, now) {
  return s.plan === "trial" &&
    s.status === "active" &&
    end(s) &&
    Date.parse(end(s)) <= now
    ? "expired"
    : s.status;
}
export default function BillingDesk({
  rows,
  failed,
  pending,
  now,
  initialPending,
}) {
  const [pendingOnly, showPending] = useState(initialPending);
  const [mode, setMode] = useState(initialPending ? "payments" : "plans"),
    [query, search] = useState(""),
    [plan, choose] = useState(""),
    [status, filter] = useState("");
  const active = rows.filter((s) => state(s, now) === "active");
  const paid = active.filter((s) => s.plan !== "trial");
  const mrr = paid.reduce((sum, s) => sum + Number(s.monthly_price || 0), 0);
  const matches = rows.filter(
    (s) =>
      (!plan || s.plan === plan) &&
      (!status || state(s, now) === status) &&
      [s.shops?.name, s.shops?.slug]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="ops">
      <div className="ops-metrics">
        {[
          ["Monthly recurring revenue", failed ? null : amount(mrr)],
          ["Paid subscriptions", failed ? null : paid.length],
          ["Active trials", failed ? null : active.length - paid.length],
        ].map(([label, n]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{n ?? "—"}</strong>
          </div>
        ))}
        <button
          onClick={() => {
            showPending(true);
            setMode("payments");
          }}
          aria-pressed={mode === "payments" && pendingOnly}
        >
          <span>Pending payments</span>
          <strong>
            {pending ?? "—"} <ChevronRight size={16} />
          </strong>
        </button>
      </div>
      <div className="ops-tabs">
        {tabs.map(([key, name, Icon]) => (
          <button
            key={key}
            aria-pressed={key === mode}
            onClick={() => {
              showPending(false);
              setMode(key);
            }}
          >
            <Icon size={17} />
            {name}
          </button>
        ))}
      </div>
      {failed && (
        <p role="alert">
          Shop subscriptions could not be loaded. Refresh to retry.
        </p>
      )}
      {mode === "plans" ? (
        <div className="ops-list">
          <div className="ops-tools">
            <label>
              <Search size={17} />
              <input
                aria-label="Search shops"
                placeholder="Search name or slug"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <select
              aria-label="Plan"
              value={plan}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="">All plans</option>
              {[...new Set(rows.map((s) => s.plan))].sort().map((p) => (
                <option key={p} value={p}>
                  {p[0].toUpperCase() + p.slice(1)}
                </option>
              ))}
            </select>
            <select
              aria-label="Subscription status"
              value={status}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All statuses</option>
              {["active", "expired", "past_due", "cancelled"].map((s) => (
                <option key={s} value={s}>
                  {s[0].toUpperCase() + s.slice(1).replace("_", " ")}
                </option>
              ))}
            </select>
            <span>
              {matches.length} of {rows.length}
            </span>
          </div>
          <div className="sub-line sub-head">
            <span>Shop</span>
            <span>Plan</span>
            <span>Status</span>
            <span>Period ends</span>
            <span>Monthly rate</span>
          </div>
          {!matches.length && !failed && (
            <p className="ops-empty">
              {rows.length
                ? "No subscriptions match your filters."
                : "No subscriptions yet."}
            </p>
          )}
          {matches.map((s) => (
            <Link
              className="sub-line"
              href={s.shops?.id ? "/admin/shops/" + s.shops.id : "/admin/shops"}
              key={s.id}
            >
              <span>
                <b>{s.shops?.name || "Unknown shop"}</b>
                <small>{s.shops?.slug}</small>
              </span>
              <span className="capitalize">{s.plan}</span>
              <span className="ops-state" data-state={state(s, now)}>
                {state(s, now).replace("_", " ")}
              </span>
              <span>
                {end(s)
                  ? new Date(end(s)).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      timeZone: "Asia/Colombo",
                    })
                  : "—"}
              </span>
              <b>
                {s.plan === "trial"
                  ? "Free"
                  : s.monthly_price == null
                    ? "—"
                    : amount(s.monthly_price)}
              </b>
              <ChevronRight size={16} />
            </Link>
          ))}
        </div>
      ) : (
        <Transfers
          shops={rows.map((s) => s.shops).filter(Boolean)}
          mode={mode}
          pending={pendingOnly}
          setPending={showPending}
          onRecorded={() => setMode("payments")}
        />
      )}
    </div>
  );
}
