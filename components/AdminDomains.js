"use client";
import { useState } from "react";
import {
  Globe,
  Monitor,
  ChevronDown,
  Lock,
  RefreshCw,
  Search,
} from "lucide-react";
const groups = [
  ["All domains", null],
  ["Needs action", ["requested", "confirmed", "checking"]],
  ["Waiting on shop", ["saved", "published"]],
  ["Connected", ["connected"]],
];
const help = {
  saved:
    "Wait for the owner to request setup and confirm their domain on WhatsApp.",
  requested:
    "Check the owner’s confirmation on WhatsApp before preparing DNS records.",
  confirmed:
    "Add this domain to the hosting project. Publish the exact DNS records for the shop owner.",
  published:
    "The records are visible to the owner. Wait for their DNS update before verifying.",
  checking: "Check DNS and HTTPS for this address before marking it connected.",
  connected: "Verify the live address before making any further changes.",
};
export default function AdminDomains({
  actionOnly,
  rows,
  busy,
  error,
  labels,
  sync,
  children,
}) {
  const [group, pick] = useState(actionOnly ? 1 : 0),
    [query, search] = useState(""),
    [kind, type] = useState(""),
    [status, filter] = useState(""),
    [expanded, open] = useState(null);
  const items = rows || [];
  const matches = (r, i) => !groups[i][1] || groups[i][1].includes(r.status);
  const visible = items.filter(
    (r) =>
      matches(r, group) &&
      (!kind || r.kind === kind) &&
      (!status || r.status === status) &&
      [r.domain, r.shops?.name, r.shops?.slug]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="ops">
      <div className="ops-metrics">
        {groups.map(([name], i) => (
          <button
            type="button"
            key={name}
            aria-pressed={group === i}
            onClick={() => {
              pick(i);
              filter("");
            }}
          >
            <span>{name}</span>
            <strong>
              {rows ? items.filter((r) => matches(r, i)).length : "—"}
            </strong>
          </button>
        ))}
      </div>
      <div className="ops-list">
        <div className="ops-tools">
          <label>
            <Search size={17} />
            <input
              aria-label="Search domains"
              placeholder="Search shop or domain"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <select
            aria-label="Type"
            value={kind}
            onChange={(e) => type(e.target.value)}
          >
            <option value="">All types</option>
            <option value="storefront">Website</option>
            <option value="pos">POS</option>
          </select>
          <select
            aria-label="Status"
            value={status}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">All stages</option>
            {Object.entries(labels)
              .filter(([key]) => matches({ status: key }, group))
              .map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
          </select>
          <button disabled={busy} onClick={() => sync()}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
        {error && (
          <p role="alert" className="text-rose-700 p-4">
            {error}
          </p>
        )}
        {!visible.length && !error && (
          <p className="ops-empty">
            {busy
              ? "Loading domains…"
              : items.length
                ? "No matching domains. Try another filter."
                : "No shop domains yet. Saved addresses will appear here."}
          </p>
        )}
        {items.map((row) => {
          const active = expanded === row.id;
          const Icon = row.kind === "pos" ? Monitor : Globe;
          return (
            <section
              key={row.id}
              hidden={!visible.includes(row)}
              className="domain-item"
            >
              <button
                type="button"
                className="domain-line"
                aria-expanded={active}
                onClick={() => open(active ? null : row.id)}
              >
                <span className="ops-icon">
                  <Icon size={19} />
                </span>
                <span>
                  <b>{row.domain}</b>
                  <small>
                    {row.kind === "pos" ? "POS" : "Website"} ·{" "}
                    {row.shops?.name || row.shops?.slug}
                  </small>
                </span>
                <span className="ops-state" data-state={row.status}>
                  {row.locked && <Lock aria-label="Locked" size={13} />}
                  {labels[row.status]}
                </span>
                <ChevronDown size={17} />
              </button>
              <div hidden={!active} className="domain-edit">
                <p>{help[row.status]}</p>
                <fieldset disabled={busy} className="space-y-4 min-w-0">
                  {children(row)}
                </fieldset>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
