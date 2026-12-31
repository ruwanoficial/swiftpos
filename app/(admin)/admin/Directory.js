"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { Search, ChevronRight, Store, UserRound, Globe } from "lucide-react";
import { matches, dateLabel, rupees } from "@/lib/adminDirectory.mjs";
const size = 15;
const label = (v) =>
  v.replaceAll("_", " ").replace(/^./, (s) => s.toUpperCase());
export default function Directory({ rows, users = false, initial }) {
  const groups = users
    ? {
        all: "All users",
        active: "Active",
        inactive: "Inactive",
        unassigned: "No shop",
      }
    : {
        all: "All shops",
        paid: "Paid subscriptions",
        trials: "Active trials",
        online: "Website enabled",
      };
  const [group, pick] = useState(
      Object.hasOwn(groups, initial) ? initial : "all",
    ),
    [q, search] = useState(""),
    [kind, choose] = useState(""),
    [status, filter] = useState(""),
    [sort, order] = useState(initial === "trials" ? "end" : "new"),
    [page, move] = useState(0);
  const list = useRef(null);
  const name = (r) => (users ? r.full_name : r.name);
  const pool = rows.filter((r) => matches(r, group));
  const field = users ? "role" : "plan";
  const term = q.trim().toLowerCase();
  const result = pool.filter(
    (r) =>
      (!kind || r[field] === kind) &&
      (!status || r.status === status) &&
      [name(r), r.email, r.slug, r.city, r.shops?.name, r.shops?.slug]
        .join(" ")
        .toLowerCase()
        .includes(term),
  );
  if (sort === "name")
    result.sort((a, b) => String(name(a)).localeCompare(String(name(b))));
  if (sort === "old") result.reverse();
  if (sort === "login")
    result.sort((a, b) =>
      (b.last_login_at || "").localeCompare(a.last_login_at || ""),
    );
  if (sort === "end")
    result.sort((a, b) => (a.ends || "z").localeCompare(b.ends || "z"));
  const start = page * size;
  function change(fn, value) {
    fn(value);
    move(0);
  }
  function select(key) {
    change(pick, key);
    filter("");
    choose("");
  }
  function jump(n) {
    move(n);
    list.current.scrollIntoView({ block: "start" });
  }
  const Icon = users ? UserRound : Store;
  return (
    <main className="ops p-4 sm:p-8 max-w-6xl mx-auto">
      <h1>{users ? "Users" : "Shops"}</h1>
      <p className="ops-caption">
        {users
          ? "Find staff accounts, check access and open their assigned shop."
          : "Review plans, storefronts and renewal dates. Select a shop to manage it."}
      </p>
      <div className="ops-metrics">
        {Object.entries(groups).map(([key, text]) => (
          <button
            key={key}
            aria-pressed={group === key}
            onClick={() => select(key)}
          >
            <span>{text}</span>
            <strong>
              {rows.filter((r) => matches(r, key)).length.toLocaleString()}
            </strong>
          </button>
        ))}
      </div>
      <div ref={list} className="ops-list">
        <div className="ops-tools">
          <label>
            <Search size={16} />
            <input
              type="search"
              aria-label="Search directory"
              placeholder={
                users ? "Name, email or shop" : "Shop, email, slug or city"
              }
              value={q}
              onChange={(e) => change(search, e.target.value)}
            />
          </label>
          <select
            aria-label={field}
            value={kind}
            onChange={(e) => change(choose, e.target.value)}
          >
            <option value="">All {field}s</option>
            {[...new Set(pool.map((r) => r[field]).filter(Boolean))]
              .sort()
              .map((k) => (
                <option key={k} value={k}>
                  {label(k)}
                </option>
              ))}
          </select>
          {!users && (
            <select
              aria-label="Subscription status"
              value={status}
              onChange={(e) => change(filter, e.target.value)}
            >
              <option value="">All statuses</option>
              {[...new Set(pool.map((r) => r.status))].sort().map((k) => (
                <option value={k} key={k}>
                  {label(k)}
                </option>
              ))}
            </select>
          )}
          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => change(order, e.target.value)}
          >
            <option value="new">Newest first</option>
            <option value="old">Oldest first</option>
            <option value="name">Name A–Z</option>
            {users ? (
              <option value="login">Recent login</option>
            ) : (
              <option value="end">Ending soon</option>
            )}
          </select>
        </div>
        <div className="dir-row dir-head">
          <span>{users ? "Account" : "Shop"}</span>
          <span>{users ? "Role & access" : "Subscription"}</span>
          <span>{users ? "Assigned shop" : "Monthly rate"}</span>
          <span>{users ? "Last login" : "Period ends"}</span>
        </div>
        {result.slice(start, start + size).map((r) => {
          const state = users
            ? r.is_active
              ? "active"
              : "inactive"
            : r.status;
          const id = users ? r.shops?.id : r.id;
          const content = (
            <>
              <span className="dir-name">
                <span className="ops-icon">
                  <Icon size={18} />
                </span>
                <span>
                  <b>{name(r) || "Unnamed"}</b>
                  <small>{r.email || r.slug}</small>
                  <small>Joined {dateLabel(r.created_at)}</small>
                </span>
              </span>
              <span>
                <b>{label(r[field] || "unknown")}</b>
                <span className="ops-state" data-state={state}>
                  {label(state)}
                </span>
              </span>
              <span>
                {users ? r.shops?.name || "No shop" : rupees(r.price)}
                {users ? (
                  <small>{r.shops?.slug}</small>
                ) : (
                  <small>
                    {r.storefront_enabled ? (
                      <>
                        <Globe className="inline" size={12} /> Website enabled
                      </>
                    ) : (
                      "Website off"
                    )}
                  </small>
                )}
              </span>
              <span>
                <small className="sm:hidden">
                  {users ? "Last login" : "Period ends"}
                </small>
                {users
                  ? r.last_login_at
                    ? dateLabel(r.last_login_at)
                    : "Not recorded"
                  : dateLabel(r.ends)}
              </span>
              {id && <ChevronRight size={16} />}
            </>
          );
          return id ? (
            <Link className="dir-row" href={"/admin/shops/" + id} key={r.id}>
              {content}
            </Link>
          ) : (
            <div className="dir-row" key={r.id}>
              {content}
            </div>
          );
        })}
        {!result.length && (
          <p className="ops-empty">
            {rows.length ? "No matches for these filters." : "No records yet."}
          </p>
        )}
        <footer className="ops-tools">
          <span role="status">
            {result.length ? start + 1 : 0}–
            {Math.min(start + size, result.length)} of {result.length}
          </span>
          {(q || kind || status || group !== "all" || sort !== "new") && (
            <button
              onClick={() => {
                select("all");
                search("");
                order("new");
              }}
            >
              Reset
            </button>
          )}
          {result.length > size && (
            <>
              <button disabled={!page} onClick={() => jump(page - 1)}>
                Previous
              </button>
              <button
                disabled={start + size >= result.length}
                onClick={() => jump(page + 1)}
              >
                Next
              </button>
            </>
          )}
        </footer>
      </div>
    </main>
  );
}
