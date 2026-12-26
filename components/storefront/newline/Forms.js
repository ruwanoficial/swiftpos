import { useRef, useState } from "react";
import { Banknote, ArrowRight, CheckCircle2 } from "lucide-react";
import { submit } from "./actions";
import { Story, Details } from "./content";

export default function Forms({ shop, url, page, cart, total, clear, money }) {
  const checkout = page === "checkout",
    business = page === "business",
    repair = page === "repairs";
  const [busy, wait] = useState(false),
    [error, warn] = useState(""),
    [receipt, done] = useState("");
  const key = useRef(shop.checkoutKey);
  async function send(e) {
    e.preventDefault();
    if (busy) return;
    const body = Object.fromEntries(new FormData(e.currentTarget));
    if (checkout) {
      Object.assign(body, {
        key: key.current,
        total: Math.round((total + shop.fee) * 100) / 100,
        items: cart.map(({ product, option, qty }) => ({
          id: product.id,
          variant: option === product ? null : option.id,
          qty,
          price: option.price,
        })),
      });
    }
    wait(true);
    warn("");
    try {
      const result = await submit(shop.id, page, body);
      if (result.error) return warn(result.error);
      done(result.number);
      if (checkout) clear();
    } catch {
      warn(
        "Could not confirm your request. Contact the shop before trying again.",
      );
    } finally {
      wait(false);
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
            ? "We’ll confirm your order by phone. Pay in cash on delivery."
            : "We’ll contact you during shop hours."}
        </p>
        <a href={url("")} className="link">
          Back to store <ArrowRight />
        </a>
      </section>
    );
  if (
    checkout &&
    (!shop.orders || !cart.length || cart.some((i) => i.qty > i.option.max))
  )
    return (
      <a href={url("cart")} className="link">
        Review your cart <ArrowRight />
      </a>
    );
  return (
    <>
      {(business || repair) && (
        <Story shop={shop} url={url} business={business} full />
      )}
      <form id="customer" className="two service" onSubmit={send}>
        <div className="panel fields">
          <h1>
            {checkout
              ? "Delivery details"
              : business
                ? "Request a quote"
                : repair
                  ? "Describe the problem"
                  : "Contact us"}
          </h1>
          {business && (
            <label>
              Company or organisation
              <input name="company" required maxLength={100} />
            </label>
          )}
          <label>
            Full name
            <input name="name" autoComplete="name" required maxLength={100} />
          </label>
          <label>
            Phone number
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              minLength={7}
              maxLength={20}
            />
          </label>
          {checkout && (
            <>
              <label>
                Street address
                <input
                  name="address"
                  autoComplete="street-address"
                  required
                  minLength={5}
                  maxLength={250}
                />
              </label>
              <div className="pair">
                <label>
                  Town or city
                  <input name="city" required maxLength={80} />
                </label>
                <label>
                  Postal code (optional)
                  <input name="postal" maxLength={12} />
                </label>
              </div>
            </>
          )}
          <label>
            {checkout
              ? "Delivery notes (optional)"
              : business
                ? "Equipment and quantities"
                : repair
                  ? "Device model and issue"
                  : "Message"}
            <textarea
              name="message"
              required={!checkout}
              maxLength={800}
              rows={4}
            />
          </label>
          {!checkout && (
            <>
              <a className="link" href={url("privacy")} target="_blank">
                Privacy policy
              </a>
              <button disabled={busy} className="primary">
                Send request <ArrowRight />
              </button>
              {error && <p role="alert">{error}</p>}
            </>
          )}
        </div>
        {checkout ? (
          <section className="panel summary">
            <div className="row">
              <h2>Your order</h2>
              <a className="link" href={url("cart")}>
                Edit cart
              </a>
            </div>
            {cart.map(({ product, option, qty }) => (
              <div className="row" key={option.id}>
                <span>
                  {qty} × {product.name}
                  {option !== product ? " / " + option.name : ""}
                </span>
                <strong>{money(qty * option.price)}</strong>
              </div>
            ))}
            <div className="row subtotal">
              Subtotal <em>{money(total)}</em>
            </div>
            {shop.fee > 0 ? (
              <>
                <div className="row">Delivery {money(shop.fee)}</div>
                <div className="row">
                  Total <em>{money(total + shop.fee)}</em>
                </div>
              </>
            ) : (
              <p>
                Delivery is extra. We’ll call to confirm the fee before
                dispatch.
              </p>
            )}
            <strong>
              <Banknote />
              Cash on delivery
            </strong>
            <label className="agree">
              <input type="checkbox" required name="agreed" />
              <span>
                I agree to the{" "}
                <a target="_blank" href={url("terms")}>
                  terms
                </a>{" "}
                and{" "}
                <a target="_blank" href={url("delivery")}>
                  delivery conditions
                </a>
                . I’ve read the{" "}
                <a target="_blank" href={url("privacy")}>
                  privacy policy
                </a>
                .
              </span>
            </label>
            {error && <p role="alert">{error}</p>}
            {total < shop.min && <p>Minimum subtotal {money(shop.min)}</p>}
            <button disabled={busy || total < shop.min} className="primary">
              {busy ? "Submitting…" : "Place order"} <ArrowRight />
            </button>
          </section>
        ) : (
          <section className="panel summary">
            <h2>Visit or call</h2>
            <Details shop={shop} />
            {repair && (
              <p>
                Back up your data before bringing your device in. Please leave
                passwords out of your message.
              </p>
            )}
          </section>
        )}
      </form>
    </>
  );
}
