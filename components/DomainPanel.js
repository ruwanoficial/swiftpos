"use client";
import { useState, useEffect } from "react";
import { Copy, Lock, Unlock, RefreshCw } from "lucide-react";

const labels = {
  requested: "Awaiting WhatsApp confirmation",
  checking: "Verification requested",
  confirmed: "Preparing records",
  published: "DNS records ready",
  saved: "Saved",
  connected: "Connected",
};
const btn =
  "inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold border border-current/25 disabled:opacity-50 cursor-pointer";
const primary = btn + " bg-indigo-600 text-white hover:bg-indigo-700";
const field =
  "w-full min-w-0 rounded-lg border border-white/20 p-2 bg-zinc-950 text-white";
const kindName = (k) => (k === "pos" ? "POS" : "Website");

export default function DomainPanel({ admin = false, saved, shop, setLocks }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const url = "/api/domain-requests" + (admin ? "?admin=1" : "");
  async function sync(body, signal) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(
        url,
        body
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            }
          : { cache: "no-store", signal },
      );
      const data = await res.json();
      if (!res.ok) throw Error(data.error || "Unable to load domains.");
      if (signal?.aborted) return;
      const next = body
        ? rows.map((row) => (row.id === data.id ? data : row))
        : data;
      setRows(next);
      setLocks?.(Object.fromEntries(next.map((r) => [r.kind, r.locked])));
    } catch (e) {
      if (!signal?.aborted) setError(e.message);
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    sync(null, controller.signal);
    return () => controller.abort();
  }, [url]);
  const visible = rows?.filter((r) =>
    admin
      ? (!filter || filter === r.status) &&
        [r.domain, r.shops?.name, r.shops?.slug]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase())
      : r.domain === saved[r.kind + "_custom_domain"],
  );
  return (
    <div className="space-y-4 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        {admin ? (
          <>
            <input
              className={field + " flex-1 basis-48"}
              placeholder="Search shop or domain"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              aria-label="Status"
              className="bg-zinc-950 rounded-lg p-2 border border-white/20"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">All domains ({rows?.length || 0})</option>
              {Object.entries(labels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label} ({rows?.filter((r) => r.status === key).length || 0})
                </option>
              ))}
            </select>
          </>
        ) : (
          <strong className="mr-auto">Your connections</strong>
        )}
        <button
          type="button"
          className={btn}
          disabled={busy}
          onClick={() => sync()}
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>
      {error && (
        <p role="alert" className="font-semibold text-red-500">
          {error}
        </p>
      )}
      {!rows && busy && <p>Loading domains…</p>}
      {visible?.length === 0 && (
        <p>
          {admin
            ? "No matching domains."
            : "Save a domain above to request setup."}
        </p>
      )}
      {rows?.map((row) => (
        <section
          hidden={!visible.includes(row)}
          key={row.id}
          className="rounded-xl border border-current/15 p-4 space-y-3"
        >
          <header className="flex flex-wrap justify-between items-center gap-2">
            <div className="min-w-0">
              <p className="text-xs opacity-80">
                {kindName(row.kind)}{" "}
                {admin && " · " + row.shops?.name + " / " + row.shops?.slug}
              </p>
              <h3 className="font-bold text-base break-all">{row.domain}</h3>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold">
              {row.locked && <Lock size={13} />}
              {labels[row.status]}
            </span>
          </header>
          <fieldset className="space-y-3 min-w-0" disabled={busy}>
            {admin ? (
              <Editor key={row.revision} row={row} sync={sync} />
            ) : (
              <Owner row={row} shop={shop} sync={sync} />
            )}
          </fieldset>
        </section>
      ))}
    </div>
  );
}

function Owner({ row, shop, sync }) {
  const { status, domain, kind, revision, id } = row;
  const wa = (action) =>
    "https://wa.me/94773705634?text=" +
    encodeURIComponent(
      "Hi Ceylonra, " +
        action +
        " " +
        kindName(kind) +
        " domain " +
        domain +
        " for " +
        shop.name +
        " (" +
        shop.slug +
        ").",
    );
  return (
    <>
      {row.locked && (
        <p className="flex gap-2 items-center flex-wrap">
          <Lock size={14} />
          Editing locked.{" "}
          <a
            className="underline"
            target="_blank"
            rel="noopener noreferrer"
            href={wa("please help me change the")}
          >
            Request a change on WhatsApp
          </a>
        </p>
      )}
      {status === "saved" && (
        <button
          type="button"
          className={primary}
          onClick={() => sync({ kind, domain, revision })}
        >
          Request DNS setup
        </button>
      )}
      {status === "requested" && (
        <>
          <p>
            Request received. Send the prefilled message to confirm this address
            with our team.
          </p>
          <a
            className={primary}
            target="_blank"
            rel="noopener noreferrer"
            href={wa("I confirm my DNS setup request for the")}
          >
            Confirm on WhatsApp
          </a>
        </>
      )}
      {status === "confirmed" && (
        <p>Our team confirmed your request. Check back here for DNS records.</p>
      )}
      {row.records.length > 0 && (
        <>
          {status === "published" && (
            <p>
              Open DNS management at your domain provider. Add each record
              below, save your changes, then request verification. Leave
              unrelated records in place.
            </p>
          )}
          {row.note && (
            <p className="whitespace-pre-wrap break-words font-medium">
              {row.note}
            </p>
          )}
          {row.records.map((rec, i) => (
            <div
              key={i}
              className="grid sm:grid-cols-2 gap-3 p-3 border border-current/15 rounded-lg"
            >
              {Object.entries({
                type: "Type",
                host: "Name / host",
                value: "Value / target",
                ttl: "TTL",
              }).map(([key, label]) => (
                <Record key={key} label={label} value={rec[key]} />
              ))}
            </div>
          ))}
          {status === "published" && (
            <button
              type="button"
              className={primary}
              onClick={() =>
                sync({ action: "check", kind, domain, id, revision })
              }
            >
              I’ve updated DNS · Request verification
            </button>
          )}
          {status === "checking" && (
            <p>
              Our team will check your connection. DNS updates can take time to
              appear.
            </p>
          )}
          {status === "connected" && (
            <a
              className="underline font-semibold"
              target="_blank"
              rel="noopener noreferrer"
              href={"https://" + domain}
            >
              Open {domain}
            </a>
          )}
        </>
      )}
    </>
  );
}

function Record({ label, value }) {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback("Copied");
    } catch {
      setFeedback("Select the text to copy");
    }
    setTimeout(() => setFeedback(""), 2000);
  }
  return (
    <div className="min-w-0">
      <p className="text-xs opacity-75">{label}</p>
      <div className="flex items-start justify-between gap-2">
        <code className="select-all break-all">
          {value || "Provider default"}
        </code>
        {value && (
          <button
            className="p-1 cursor-pointer"
            type="button"
            aria-label={"Copy " + label}
            onClick={copy}
          >
            <Copy size={15} />
          </button>
        )}
      </div>
      <span role="status" className="text-xs">
        {feedback}
      </span>
    </div>
  );
}

function Editor({ row, sync }) {
  const [records, setRecords] = useState(row.records);
  const [note, setNote] = useState(row.note);
  const { id, revision, locked, status } = row;
  const dirty =
    JSON.stringify(records) !== JSON.stringify(row.records) ||
    note !== row.note;
  const submit = (status) => sync({ id, revision, records, note, status });
  const pending = ["saved", "requested"].includes(status);
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className={btn}
          disabled={dirty}
          onClick={() => sync({ id, revision, locked: !locked })}
        >
          {locked ? <Unlock size={14} /> : <Lock size={14} />}
          {locked ? "Unlock editing" : "Lock editing"}
        </button>
        {pending && (
          <button
            type="button"
            className={primary}
            onClick={() => submit("confirmed")}
          >
            Mark confirmed via WhatsApp
          </button>
        )}
      </div>
      {!pending && (
        <details open={status !== "connected"}>
          <summary className="font-semibold cursor-pointer">
            DNS records ({records.length})
          </summary>
          <div className="space-y-3 mt-3">
            <p className="text-xs text-slate-400">
              Enter public DNS instructions only. Never include passwords or API
              keys. Leave TTL blank for the provider default.
            </p>
            {records.map((rec, i) => {
              const update = (k, value) =>
                setRecords(
                  records.map((r, j) => (i === j ? { ...r, [k]: value } : r)),
                );
              return (
                <div
                  key={i}
                  className="grid gap-2 lg:grid-cols-[100px_1fr_2fr_100px_auto] items-end"
                >
                  <label>
                    Type
                    <select
                      className={field}
                      value={rec.type}
                      onChange={(e) => update("type", e.target.value)}
                    >
                      {["A", "AAAA", "CNAME", "TXT", "NS", "CAA", "MX"].map(
                        (t) => (
                          <option key={t}>{t}</option>
                        ),
                      )}
                    </select>
                  </label>
                  {["host", "value", "ttl"].map((k, j) => (
                    <label key={k}>
                      {["Name / host", "Value / target", "TTL"][j]}
                      <input
                        className={field}
                        value={rec[k]}
                        onChange={(e) => update(k, e.target.value)}
                      />
                    </label>
                  ))}
                  <button
                    className={btn}
                    onClick={() =>
                      setRecords(records.filter((_, j) => j !== i))
                    }
                  >
                    Remove
                  </button>
                </div>
              );
            })}
            <button
              className={btn}
              disabled={records.length >= 20}
              onClick={() =>
                setRecords([
                  ...records,
                  { type: "A", host: "@", value: "", ttl: "" },
                ])
              }
            >
              + Add record
            </button>
            <label className="block">
              Instructions for the owner
              <textarea
                maxLength={1500}
                className={field}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                className={btn}
                onClick={() => {
                  if (
                    status === "confirmed" ||
                    confirm(
                      "Hide the published records from this shop and return to draft?",
                    )
                  )
                    submit("confirmed");
                }}
              >
                {status === "confirmed" ? "Save draft" : "Unpublish to draft"}
              </button>
              <button
                className={primary}
                disabled={!records.length}
                onClick={() => submit("published")}
              >
                Publish DNS records
              </button>
              {["checking", "published"].includes(status) && (
                <button
                  className={btn}
                  disabled={dirty}
                  onClick={() => submit("connected")}
                >
                  Mark verified & connected
                </button>
              )}
            </div>
          </div>
        </details>
      )}
    </>
  );
}
