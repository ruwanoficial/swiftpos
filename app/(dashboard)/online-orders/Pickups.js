"use client";
import { useEffect, useState } from "react";
import { staffPickup } from "@/components/storefront/newline/pickup";
import { when } from "@/components/storefront/newline/market.mjs";
export default function Pickups() {
  const [rows, set] = useState([]),
    [busy, lock] = useState(false),
    [error, warn] = useState(""),
    [q, search] = useState("");
  async function run(action, id, packed) {
    if (
      action === "cancelled" &&
      !confirm("Cancel pickup and release any reserved stock?")
    )
      return;
    lock(true);
    warn("");
    try {
      if (action) {
        const result = await staffPickup(action, id, packed);
        if (result.error) warn(result.error);
      }
      const r = await staffPickup();
      if (r.error)
        warn("Pickup unavailable. Check the phase 21 database update.");
      else set(r.rows);
    } catch {
      warn("Connection interrupted. Refresh before trying again.");
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    run();
  }, []);
  return (
    <main className="p-6 space-y-5">
      <div className="flex flex-wrap gap-4 items-center">
        <h1 className="text-2xl font-bold">Store pickups</h1>
        <a href="/online-orders?tab=all">Online orders</a>
        <button disabled={busy} onClick={() => run()}>
          Refresh
        </button>
      </div>
      <input
        className="p-3 rounded-lg border"
        placeholder="Reference, phone or name"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      <p role="status">
        {error || (busy ? "Updating…" : rows.length + " open requests")}
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {rows
          .filter((r) =>
            (r.id + r.customer + r.phone)
              .toLowerCase()
              .includes(q.toLowerCase()),
          )
          .map((r) => {
            const action = {
              requested: "accepted",
              accepted: "preparing",
              preparing: "ready",
            }[r.status];
            const id = r.id.slice(0, 8).toUpperCase();
            return (
              <article
                key={r.id}
                className="rounded-2xl border p-5 space-y-3 bg-white text-slate-900"
              >
                <div className="flex justify-between">
                  <b>
                    #{id} · {when(r.slot)}
                  </b>
                  <strong className="text-green-800 uppercase">
                    {r.status}
                  </strong>
                </div>
                <p>
                  {r.customer} · <a href={"tel:" + r.phone}>{r.phone}</a>
                </p>
                <p>{r.note}</p>
                {r.items.map((x) => (
                  <label key={x.id} className="block border-t py-2">
                    <input
                      type="checkbox"
                      disabled={
                        busy || !["accepted", "preparing"].includes(r.status)
                      }
                      checked={r.packed.includes(x.id)}
                      onChange={(e) =>
                        run(
                          "preparing",
                          r.id,
                          e.target.checked
                            ? [...r.packed, x.id]
                            : r.packed.filter((k) => k !== x.id),
                        )
                      }
                    />{" "}
                    {x.qty} × {x.name} {x.variantName}
                  </label>
                ))}
                <div className="flex gap-4 flex-wrap items-center">
                  {action ? (
                    <button
                      className="px-4 py-2 rounded-lg bg-emerald-800 text-white"
                      disabled={
                        busy ||
                        (action === "ready" &&
                          r.packed.length !== r.items.length)
                      }
                      onClick={() => run(action, r.id, r.packed)}
                    >
                      {
                        {
                          accepted: "Accept & reserve",
                          preparing: "Start packing",
                          ready: "Mark ready",
                        }[action]
                      }
                    </button>
                  ) : (
                    <a
                      className="font-bold text-green-700"
                      href={"/pos?pickup=" + r.id}
                    >
                      Load into POS →
                    </a>
                  )}
                  <button
                    disabled={busy}
                    onClick={() => run("cancelled", r.id)}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={(e) => {
                      const article = e.currentTarget.closest("article");
                      article.classList.add("print-packing");
                      window.print();
                      article.classList.remove("print-packing");
                    }}
                  >
                    Print slip
                  </button>
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href={
                      "https://wa.me/" +
                      r.phone.replace(/^0/, "94").replace(/\D/g, "") +
                      "?text=" +
                      encodeURIComponent(
                        "Pickup #" +
                          id +
                          " · " +
                          r.status +
                          " · " +
                          when(r.slot),
                      )
                    }
                  >
                    WhatsApp
                  </a>
                </div>
              </article>
            );
          })}
      </div>
      <style>
        {
          "@media print{body:has(.print-packing) *{visibility:hidden}body .print-packing,body .print-packing *{visibility:visible}.print-packing{position:absolute;inset:0}.print-packing>div:last-child{display:none}}"
        }
      </style>
    </main>
  );
}
