"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { PLAN_LIMITS } from "@/lib/billing-plans.mjs";

const money = (n) => "Rs. " + Number(n).toLocaleString("en-US");
const date = (v) => new Date(v).toLocaleDateString("en-GB");
const input =
  "mt-1 block w-full rounded-lg border border-slate-400/30 bg-transparent p-2.5 text-sm";
const button =
  "rounded-lg bg-violet-600 text-white px-4 py-2.5 font-semibold hover:bg-violet-500 disabled:opacity-50";
const fields = {
  bank: "Bank",
  holder: "Account holder",
  account: "Account number",
  branch: "Branch",
};
export default function Transfers({ shops, plan, setPlan }) {
  const admin = !!shops;
  const [manual, setManual] = useState("starter");
  const selected = admin ? manual : plan;
  const amount = PLAN_LIMITS[selected].monthly_price;
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const [offset, setOffset] = useState(0),
    [pending, setPending] = useState(false),
    [version, refresh] = useState(0);
  const router = useRouter();
  const notice = useRef(null);
  useEffect(() => {
    let live = true;
    setData(null);
    fetch("/api/billing?offset=" + offset + "&pending=" + Number(pending), {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((v) => {
        if (!live) return;
        if (v.error) setError(v.error);
        else setData(v);
      })
      .catch(() => {
        if (live) setError("Could not load payments.");
      });
    return () => {
      live = false;
    };
  }, [offset, pending, version]);
  function reload() {
    setError("");
    setOffset(0);
    refresh((v) => v + 1);
  }
  async function send(form, action) {
    if (busy) return;
    form.set("action", action);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/billing", {
        method: "POST",
        headers: { "x-billing": "1" },
        body: form,
      });
      const v = await res.json();
      if (!res.ok)
        throw Error(v.error || "Check your payment history before retrying.");
      setMessage(
        {
          bank: "Bank details saved.",
          submit: "Slip received. Awaiting manual verification.",
          manual:
            "Payment recorded. Verify it below to activate the subscription.",
          approve: "Payment approved and subscription updated.",
          reject: "Payment rejected. The owner can submit another slip.",
        }[action],
      );
      if (action === "approve" || action === "reject") {
        setPending(false);
        router.refresh();
      }
      reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      notice.current?.scrollIntoView({ block: "nearest" });
    }
  }
  function review(row, action) {
    const note =
      action === "reject" ? prompt("Reason shown to the shop owner") : "";
    if (note === null) return;
    if (
      action === "approve" &&
      !confirm(
        "Confirm you received " +
          money(row.amount) +
          " from " +
          row.shops?.name +
          " (" +
          row.reference +
          "). Renewals extend by one month. Plan changes start now and replace the previous period.",
      )
    )
      return;
    const form = new FormData();
    form.set("id", row.id);
    form.set("note", note);
    send(form, action);
  }
  const bank = data?.bank;
  return (
    <section
      id="subscription-payment"
      className={
        "mb-6 scroll-mt-24 rounded-2xl p-5 border space-y-5 text-sm " +
        (admin
          ? "bg-white text-slate-900 border-slate-200"
          : "bg-white dark:bg-white/5 text-slate-900 dark:text-white border-slate-200 dark:border-white/10")
      }
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold text-lg">
          {admin ? "Subscription payments" : "Pay by bank transfer"}
        </h2>
        <button
          type="button"
          className="underline"
          onClick={reload}
          disabled={busy}
        >
          Refresh
        </button>
      </div>
      <div ref={notice} role="status">
        {error ? (
          <p className="text-rose-500">{error}</p>
        ) : message ? (
          <p className="text-emerald-500">{message}</p>
        ) : !data ? (
          "Loading payments…"
        ) : null}
      </div>
      {data && (
        <>
          {admin && (
            <details open className="border-b border-white/10 pb-4">
              <summary className="cursor-pointer font-semibold">
                Bank details ·{" "}
                {bank?.enabled ? "Accepting transfers" : "Transfers disabled"}
              </summary>
              <form
                className="space-y-4 mt-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  send(new FormData(e.currentTarget), "bank");
                }}
              >
                <div className="grid sm:grid-cols-2 gap-3">
                  {Object.entries(fields).map(([key, label]) => (
                    <label key={key}>
                      {label}
                      <input
                        className={input}
                        name={key}
                        maxLength={120}
                        required={key !== "branch"}
                        defaultValue={bank?.[key] || ""}
                      />
                    </label>
                  ))}
                </div>
                <label className="block">
                  <input
                    type="checkbox"
                    name="enabled"
                    defaultChecked={bank?.enabled ?? true}
                  />{" "}
                  Show these details to shop owners and accept slips
                </label>
                <button disabled={busy} className={button}>
                  Save bank details
                </button>
              </form>
            </details>
          )}
          {!admin &&
            (!bank ? (
              <p>
                Bank transfers are currently unavailable. <a className="underline" href="https://wa.me/94773705634">Request bank details on WhatsApp</a> before sending funds.
              </p>
            ) : (
              <dl className="grid gap-4 sm:grid-cols-2 bg-violet-500/10 rounded-xl p-4">
                {Object.entries(fields).map(
                  ([key, label]) =>
                    bank[key] && (
                      <div key={key}>
                        <dt className="opacity-70">{label}</dt>
                        <dd className="font-semibold select-all break-words">
                          {bank[key]}
                        </dd>
                      </div>
                    ),
                )}
              </dl>
            ))}
          {!admin && offset > 0 ? null : !admin &&
            data.rows.some((r) => r.status === "pending") ? (
            <p>A payment is awaiting review. Please do not pay again.</p>
          ) : (
            (admin || bank) && (
              <details open={!admin}>
                <summary className="cursor-pointer font-semibold">
                  {admin
                    ? "Record a payment manually"
                    : "Transfer the exact monthly amount, then upload your slip"}
                </summary>
                <form
                  className="mt-4 space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    send(
                      new FormData(e.currentTarget),
                      admin ? "manual" : "submit",
                    );
                  }}
                >
                  <div className="grid sm:grid-cols-2 gap-4">
                    {admin && (
                      <>
                        <label>
                          Shop
                          <select
                            className={input}
                            name="shop"
                            required
                            defaultValue=""
                          >
                            <option value="">Select shop</option>
                            {shops.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name} · {s.slug}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Payment method
                          <select className={input} name="method">
                            <option value="bank_transfer">Bank transfer</option>
                            <option value="cash">Cash</option>
                          </select>
                        </label>
                      </>
                    )}
                    <label>
                      Monthly plan
                      <select
                        name="plan"
                        className={input}
                        value={selected}
                        onChange={(e) =>
                          (admin ? setManual : setPlan)(e.target.value)
                        }
                      >
                        {Object.entries(PLAN_LIMITS).map(([id, p]) => (
                          <option key={id} value={id}>
                            {id.toUpperCase()} · {money(p.monthly_price)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <input type="hidden" name="amount" value={amount} />
                    <input
                      type="hidden"
                      name="revision"
                      value={bank?.revision || ""}
                    />
                    <label>
                      Transaction or receipt reference
                      <input
                        name="reference"
                        required
                        maxLength={100}
                        className={input}
                      />
                    </label>
                  </div>
                  {!admin && (
                    <>
                      <label className="block">
                        Payment slip · JPG, PNG or PDF up to 2 MB
                        <input
                          type="file"
                          className={input}
                          required
                          name="slip"
                          accept="image/jpeg,image/png,application/pdf"
                        />
                      </label>
                      <p>
                        Renewals extend your active plan by one month. A
                        different plan starts on approval and replaces your
                        remaining period.
                      </p>
                    </>
                  )}
                  <button className={button} disabled={busy}>
                    {busy
                      ? "Saving…"
                      : admin
                        ? "Record for review"
                        : "Submit payment slip"}
                  </button>
                </form>
              </details>
            )
          )}
          <div className="flex justify-between items-center">
            <h3 className="font-bold">Payment history</h3>
            {admin && (
              <label>
                <input
                  type="checkbox"
                  checked={pending}
                  onChange={(e) => {
                    setOffset(0);
                    setPending(e.target.checked);
                  }}
                />{" "}
                Pending only
              </label>
            )}
          </div>
          {!data.rows.length && (
            <p className="opacity-70">No payments to show.</p>
          )}
          {data.rows.map((row) => (
            <article
              key={row.id}
              className="border-t border-slate-400/25 pt-4 space-y-2 break-words"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong>
                  {admin && row.shops?.name + " · "}
                  {row.plan.toUpperCase()} · {money(row.amount)}
                </strong>
                <span
                  className={
                    "font-semibold capitalize " +
                    {
                      approved: "text-emerald-500",
                      pending: "text-amber-500",
                      rejected: "text-rose-500",
                    }[row.status]
                  }
                >
                  {row.status}
                </span>
              </div>
              <p>
                {date(row.created_at)} ·{" "}
                {row.method === "cash" ? "Cash" : "Bank transfer"} ·{" "}
                {row.reference}
              </p>
              {row.bank_snapshot && (
                <p>
                  Sent to {row.bank_snapshot.bank} · {row.bank_snapshot.account}
                </p>
              )}
              {row.note && <p>{row.note}</p>}
              {row.paid_until && <p>Paid through {date(row.paid_until)}</p>}
              {admin && (
                <div className="flex items-center flex-wrap gap-4">
                  {row.mime ? (
                    <a
                      target="_blank"
                      rel="noreferrer"
                      className="underline text-sky-300"
                      href={"/api/billing?slip=" + row.id}
                    >
                      View slip ↗
                    </a>
                  ) : (
                    <span>Manual entry</span>
                  )}
                  {row.status === "pending" && (
                    <>
                      <button
                        className={button}
                        disabled={busy}
                        onClick={() => review(row, "approve")}
                      >
                        Approve
                      </button>
                      <button
                        className="text-rose-400"
                        disabled={busy}
                        onClick={() => review(row, "reject")}
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              )}
            </article>
          ))}
          <div className="flex gap-4">
            {offset > 0 && (
              <button onClick={() => setOffset(offset - 20)}>← Previous</button>
            )}
            {data.more && (
              <button onClick={() => setOffset(offset + 20)}>Next →</button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
