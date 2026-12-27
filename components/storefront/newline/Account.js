import { submitSlip } from "./actions";
import { Details } from "./content";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { buyerSession } from "./buyerActions";
export function Transfer({ shop, reference, amount, received }) {
  const n = shop.ts.newline || {};
  const [sent, setSent] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function upload(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (!form.get("slip")?.size || form.get("slip").size > 2097152)
      return setError("Choose a receipt up to 2 MB.");
    setBusy(true);
    setError("");
    try {
      const result = await submitSlip(shop.id, reference, form);
      if (result.ok) setSent(true);
      else setError(result.error);
    } catch {
      setError("Upload failed. Please try again or call the shop.");
    } finally {
      setBusy(false);
    }
  }
  if (received || sent)
    return (
      <div className="transfer" role="status">
        <h2>Receipt submitted</h2>
        <p>
          We’re checking your deposit for #{reference}. Please don’t transfer
          again.
        </p>
        <Details shop={shop} compact />
      </div>
    );
  return (
    <div className="transfer">
      <h2>Transfer {amount}</h2>
      <p>
        Use <strong>{reference}</strong> as the bank reference.
      </p>
      {n.bankName && n.accountName && n.accountNumber ? (
        <dl>
          <dt>Bank</dt>
          <dd>
            {n.bankName} {n.branch}
          </dd>
          <dt>Account holder</dt>
          <dd>{n.accountName}</dd>
          <dt>Account number</dt>
          <dd>{n.accountNumber}</dd>
        </dl>
      ) : (
        <p>
          Contact {shop.name} {shop.phone} for bank details before transferring.
        </p>
      )}
      <p>
        We verify the deposit before packing. Pay the courier directly on
        arrival.
      </p>
      <form className="fields" onSubmit={upload}>
        <label>
          Bank transfer receipt · JPG, PNG or PDF up to 2 MB
          <input
            type="file"
            required
            name="slip"
            accept="image/jpeg,image/png,application/pdf"
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className="primary">
          {busy ? "Uploading…" : "Submit payment receipt"}
        </button>
      </form>
      <Details shop={shop} compact />
    </div>
  );
}
export default function Account({ shop, url, money, checkout = false }) {
  const [mode, setMode] = useState("login"),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  const router = useRouter();
  useEffect(() => {
    if (!shop.buyer) return;
    const refresh = () => {
      if (!document.hidden) router.refresh();
    };
    const timer = setInterval(refresh, 45000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [shop.buyer, router]);
  async function run(action, form) {
    setBusy(true);
    setNotice("");
    try {
      const result = await buyerSession(shop.id, action, form);
      if (result.ok) {
        window.location.reload();
        return;
      }
      if (result.message) setMode("login");
      setNotice(result.error || result.message);
    } catch {
      setNotice("Unable to connect. Please try again.");
    }
    setBusy(false);
  }
  if (shop.buyer)
    return (
      <section className="panel fields customer-account">
        <h1>My account</h1>
        <p>{shop.buyer}</p>
        <button className="link" disabled={busy} onClick={() => run("logout")}>
          Sign out
        </button>
        {notice && <p role="alert">{notice}</p>}
        <Details shop={shop} compact />
        <div className="row">
          <h2>Recent orders</h2>
          <button className="link" onClick={() => router.refresh()}>
            Refresh
          </button>
        </div>
        {shop.history === null ? (
          <p>Order history is unavailable.</p>
        ) : !shop.history?.length ? (
          <p>No orders yet.</p>
        ) : (
          shop.history.map((o) => (
            <article className="panel" key={o.order_number}>
              <div className="row">
                <strong>#{o.order_number}</strong>
                <span>
                  {o.status === "pending"
                    ? o.slip_received_at
                      ? "Checking payment"
                      : "Awaiting transfer"
                    : o.status}
                </span>
              </div>
              {o.status !== "cancelled" && <OrderProgress status={o.status} />}
              <p>{o.customer_address}</p>
              {o.items?.map((item, i) => (
                <p key={i}>
                  {item.quantity} × {item.product_name} {item.variant_name}
                </p>
              ))}
              <p>
                {"Products " + money(o.total)} · Payment {o.payment_status}
              </p>
              {o.status === "pending" && o.payment_status === "pending" && (
                <Transfer
                  shop={shop}
                  received={o.slip_received_at}
                  reference={o.order_number}
                  amount={money(o.total)}
                />
              )}
              {o.tracking_number && (
                <p>
                  Courier tracking number <strong>{o.tracking_number}</strong>
                </p>
              )}
            </article>
          ))
        )}
        <a className="primary" href={url("products")}>
          Continue shopping
        </a>
      </section>
    );
  const signup = mode === "register";
  return (
    <form
      className="panel fields customer-account"
      onSubmit={(e) => {
        e.preventDefault();
        run(mode, Object.fromEntries(new FormData(e.currentTarget)));
      }}
    >
      <h1>{signup ? "Create account" : "Sign in"}</h1>
      <p>
        {checkout
          ? "Your cart is saved. Sign in to complete your order."
          : "Access your orders and delivery updates."}
      </p>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          minLength={signup ? 8 : 1}
          maxLength={128}
          autoComplete={signup ? "new-password" : "current-password"}
          placeholder={signup ? "At least 8 characters" : ""}
          required
        />
      </label>
      {notice && <p role="status">{notice}</p>}
      <button disabled={busy} className="primary">
        {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
      </button>
      <button
        type="button"
        className="link"
        disabled={busy}
        onClick={() => {
          setMode(signup ? "login" : "register");
          setNotice("");
        }}
      >
        {signup
          ? "Already registered? Sign in"
          : "New customer? Create account"}
      </button>
    </form>
  );
}

function OrderProgress({ status }) {
  const steps = {
    pending: "Reserved",
    confirmed: "Paid",
    preparing: "Packing",
    ready: "Packed",
    shipped: "Shipped",
    delivered: "Delivered",
  };
  const current = Object.keys(steps).indexOf(status);
  return (
    <ol className="order-progress" aria-label="Order progress">
      {Object.entries(steps).map(([id, label], i) => (
        <li
          key={id}
          className={i <= current ? "reached" : ""}
          aria-current={i === current ? "step" : undefined}
        >
          {label}
        </li>
      ))}
    </ol>
  );
}
