"use client";
import { useState, useEffect } from "react";
import { Banknote, Truck, ArrowRight, CheckCircle2 } from "lucide-react";
import { money, item } from "./catalog";
export default function OrderForm({
  subject,
  checkout,
  cart,
  entries,
  total,
  ready,
  clear,
}) {
  const [brand, setBrand] = useState("");
  useEffect(() => {
    if (!subject && !checkout)
      setBrand(
        new URLSearchParams(location.search).get("brand")?.slice(0, 32) || "",
      );
  }, [subject, checkout]);
  const [busy, setBusy] = useState(false),
    [error, warn] = useState(""),
    [receipt, confirm] = useState("");
  async function send(e) {
    e.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (subject) data.subject = subject;
    if (checkout)
      Object.assign(data, {
        cart,
        payment: "COD",
        agreed: data.agreed === "on",
      });
    setBusy(true);
    warn("");
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        warn(
          res.status === 400
            ? "Check your phone number and required fields."
            : "Could not save your details. Please try again.",
        );
        return;
      }
      confirm((await res.json()).id);
      if (checkout) clear();
    } catch {
      warn(
        "Connection interrupted. Please call to check whether your request arrived.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (receipt)
    return (
      <section className="panel summary" role="status">
        <CheckCircle2 />
        <h1>{checkout ? "Order received" : "Message received"}</h1>
        <strong>Reference #{receipt}</strong>
        <p>
          {checkout
            ? "We’ll call to confirm availability, the delivery charge and your total. Pay in cash when your order arrives."
            : "We’ll call you back during shop hours."}
        </p>
        <a className="link" href="/">
          Back to home <ArrowRight />
        </a>
      </section>
    );
  if (checkout && !entries.length)
    return ready ? (
      <div className="panel summary">
        <h2>Your cart is empty</h2>
        <a className="link" href="/shop">
          Browse products
        </a>
      </div>
    ) : null;
  return (
    <>
      <form className="panel fields" id="customer" onSubmit={send}>
        {subject === "Business quote" ? (
          <h2>Request a quote</h2>
        ) : (
          <h1>
            {checkout
              ? "Delivery details"
              : subject
                ? "Computer repairs"
                : brand
                  ? "Ask about " + brand
                  : "Contact us"}
          </h1>
        )}
        {subject === "Business quote" && (
          <label>
            Company or organisation
            <input
              required
              name="company"
              autoComplete="organization"
              maxLength={100}
            />
          </label>
        )}
        {!subject && !checkout && (
          <p>
            Ask about a product or an existing order. Include your order
            reference if you have one and we’ll call you back.
          </p>
        )}
        <label>
          Full name
          <input required name="name" autoComplete="name" maxLength={100} />
        </label>
        <label>
          Phone number
          <input
            required
            name="phone"
            type="tel"
            autoComplete="tel"
            minLength={7}
            maxLength={20}
            placeholder="077 123 4567"
          />
        </label>
        {checkout && (
          <>
            <label>
              Street address
              <input
                required
                minLength={5}
                name="address"
                autoComplete="street-address"
                maxLength={250}
                placeholder="House number, street and area"
              />
            </label>
            <div className="pair">
              <label>
                Town or city
                <input
                  required
                  name="city"
                  autoComplete="address-level2"
                  maxLength={80}
                />
              </label>
              <label>
                Postal code (optional)
                <input
                  name="postalCode"
                  autoComplete="postal-code"
                  maxLength={12}
                />
              </label>
            </div>
          </>
        )}
        <label>
          {checkout
            ? "Delivery notes (optional)"
            : subject === "Repair"
              ? "Device model and problem"
              : subject
                ? "Equipment and quantities"
                : "Message"}
          <textarea
            key={brand}
            defaultValue={
              brand
                ? "Please check availability and pricing for " + brand + " "
                : ""
            }
            name="message"
            rows={4}
            required={!checkout}
            maxLength={800}
          />
        </label>
        {!checkout && (
          <>
            <p>
              See how we use your details in our{" "}
              <a href="/privacy" target="_blank">
                privacy policy
              </a>
              .
            </p>
            <button className="primary" disabled={busy}>
              {subject ? "Send request" : "Send message"} <ArrowRight />
            </button>
            {error && <p role="alert">{error}</p>}
          </>
        )}
      </form>
      {checkout && (
        <section className="panel summary">
          <div className="row">
            <h2>Your order</h2>
            <a className="link" href="/cart">
              Edit
            </a>
          </div>
          {entries.map(([k, n]) => (
            <div key={k} className="row">
              <span>
                {n} × {item(k)[1]}
              </span>
              <strong>{money(n * item(k)[3])}</strong>
            </div>
          ))}
          <div className="row subtotal">
            Subtotal <em>{money(total)}</em>
          </div>
          <strong>
            <Truck />
            Delivery fee
          </strong>
          <p>
            You pay the courier fee in addition to the subtotal. We’ll call to
            confirm the fee and full amount before dispatch.
          </p>
          <strong>
            <Banknote />
            Cash on delivery
          </strong>
          <p>Pay the confirmed total in cash when your order arrives.</p>
          <label className="agree">
            <input type="checkbox" required name="agreed" form="customer" />
            <span>
              I agree to the{" "}
              <a href="/terms" target="_blank">
                terms of service
              </a>{" "}
              and{" "}
              <a href="/delivery" target="_blank">
                delivery conditions
              </a>
              . I’ve read the{" "}
              <a href="/privacy" target="_blank">
                privacy policy
              </a>
              .
            </span>
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="primary" form="customer" disabled={busy}>
            {busy ? "Submitting…" : "Place order"}
            <ArrowRight />
          </button>
        </section>
      )}
    </>
  );
}
