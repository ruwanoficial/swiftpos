"use client";
import Feedback from "./feedback";
import { useState } from "react";
import { money } from "../catalog";
import { LockKeyhole, RefreshCw, Phone, ArrowLeft } from "lucide-react";
import "./inbox.css";

export default function Inbox() {
  const [key, login] = useState("");
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState("All");
  const [query, search] = useState("");
  const [error, report] = useState("");
  const [busy, setBusy] = useState(false);

  async function request(token, change) {
    setBusy(true);
    report("");
    try {
      const response = await fetch("/api/inbox", {
        method: change ? "PATCH" : "GET",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(change),
      });
      if (response.status === 401) {
        login("");
        setRows([]);
        report("Check your admin key and try again.");
        return;
      }
      if (!response.ok) throw Error();
      if (change) {
        setRows(
          rows.map((row) =>
            row.id === change.id ? { ...row, ...change } : row,
          ),
        );
      } else {
        setRows(await response.json());
        login(token);
      }
    } catch {
      report("Could not reach the inbox. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  const matches = rows.filter(
    (row) =>
      (filter === "All" || row.status === filter) &&
      [
        row.name,
        row.phone,
        row.id.slice(0, 8),
        row.message,
        row.company,
        row.subject,
        row.lines.length ? "Order" : "Support",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase().replace(/^#/, "")),
  );

  return (
    <main className="inbox wrap">
      <div className="row">
        <a className="link" href="/">
          <ArrowLeft size={17} /> Newline Computers
        </a>
        {key && (
          <button
            disabled={busy}
            onClick={() => {
              login("");
              setRows([]);
              search("");
              setFilter("All");
              report("");
            }}
          >
            Sign out
          </button>
        )}
      </div>
      {!key ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            request(e.currentTarget.elements.secret.value.trim());
          }}
        >
          <LockKeyhole color="var(--blue)" size={34} />
          <h2>Staff sign in</h2>
          <label>
            Admin key
            <input
              type="password"
              autoComplete="current-password"
              name="secret"
              required
            />
          </label>
          <button disabled={busy} className="primary">
            Open inbox
          </button>
        </form>
      ) : (
        <>
          <div className="row">
            <h2>Customer requests</h2>
            <button disabled={busy} onClick={() => request(key)}>
              <RefreshCw size={17} /> Refresh
            </button>
          </div>
          <p>
            {rows.filter((r) => r.status === "New").length} awaiting a callback
            · {rows.length} total
          </p>
          <Feedback token={key} />
          <div className="filters">
            <input
              type="search"
              placeholder="Name, phone or reference"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Filter status"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {["All", "New", "Contacted", "Closed"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          {!matches.length && <p>No requests to show.</p>}
          {matches.map((r) => (
            <article key={r.id}>
              <div className="row">
                <em>
                  {r.lines.length ? "Order" : r.subject || "Support"} #
                  {r.id.slice(0, 8)}
                </em>
                <select
                  disabled={busy}
                  aria-label={"Status for " + r.name}
                  value={r.status}
                  onChange={(e) =>
                    request(key, { id: r.id, status: e.target.value })
                  }
                >
                  {["New", "Contacted", "Closed"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <p>{new Date(r.date).toLocaleString()}</p>
              <div className="row">
                <strong>{r.name}</strong>
                <a className="link" href={"tel:" + r.phone.replaceAll(" ", "")}>
                  <Phone size={16} /> {r.phone}
                </a>
              </div>
              {r.delivery && (
                <p>
                  {r.delivery.address}, {r.delivery.city}{" "}
                  {r.delivery.postalCode}
                  <br />
                  {r.delivery.courier} · {r.delivery.payment} · Buyer pays
                  delivery
                </p>
              )}
              {r.company && <strong>{r.company}</strong>}
              {r.message && <p>{r.message}</p>}
              {r.lines.map((line, i) => (
                <div key={i}>
                  <div className="row">
                    <span>
                      {line.qty} × {line.product}
                    </span>
                    {money(line.qty * line.unitPrice)}
                  </div>
                  <p>{line.spec}</p>
                </div>
              ))}
              {!!r.lines.length && (
                <strong>
                  Subtotal{" "}
                  {money(
                    r.lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0),
                  )}
                </strong>
              )}
            </article>
          ))}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </main>
  );
}
