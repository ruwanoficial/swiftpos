import Account, { Transfer } from "./Account";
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
        prepay: shop.prepay,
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
      done({ number: result.number, total });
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
        <strong>Reference #{receipt.number}</strong>
        {checkout && shop.prepay ? (
          <>
            <Transfer
              shop={shop}
              reference={receipt.number}
              amount={money(receipt.total)}
            />
            <a className="link" href={url("account")}>
              Track my order
            </a>
          </>
        ) : (
          <p>
            {checkout
              ? "We’ll confirm your order by phone. Pay in cash on delivery."
              : "We’ll contact you during shop hours."}
          </p>
        )}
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
  if (checkout && shop.prepay && !shop.buyer)
    return <Account shop={shop} url={url} money={money} checkout />;
  const location = shop.ts.contact?.map_query?.trim() || shop.address;
  const maps = shop.ts.contact?.maps_url?.trim();
  const directions = /^https:\/\//i.test(maps)
    ? maps
    : location
      ? "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(location)
      : null;
  return (
    <>
      {page === "contact" && (
        <section className="visit">
          <div>
            <span className="visit-label">{shop.name}</span>
            <h1>Get in touch</h1>
            <p>
              Need help choosing a product or arranging a repair? Call us, send
              a message or visit the shop.
            </p>
            <nav>
              {shop.phone && (
                <a className="primary" href={"tel:" + shop.phone}>
                  Call {shop.phone}
                </a>
              )}
              {directions && (
                <a
                  target="_blank"
                  rel="noreferrer"
                  className="link"
                  href={directions}
                >
                  Get directions ↗
                </a>
              )}
            </nav>
          </div>
          {location && (
            <iframe
              title={"Map of " + shop.name}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src={
                "https://www.google.com/maps?q=" +
                encodeURIComponent(location) +
                "&z=16&output=embed"
              }
            />
          )}
        </section>
      )}
      {(business || repair) && (
        <Story shop={shop} url={url} business={business} full />
      )}
      <form id="customer" className="two service" onSubmit={send}>
        <div className="panel fields">
          {page === "contact" ? (
            <h2>Send us a message</h2>
          ) : (
            <h1>
              {checkout
                ? "Delivery details"
                : business
                  ? "Request a quote"
                  : repair
                    ? "Describe the problem"
                    : "Contact us"}
            </h1>
          )}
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
            {shop.prepay ? (
              <p>
                Transfer only the subtotal. Pay the courier separately when your
                parcel arrives.
              </p>
            ) : shop.fee > 0 ? (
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
              {shop.prepay
                ? "Bank transfer before packing"
                : "Cash on delivery"}
            </strong>
            {shop.prepay && (
              <p>
                Use the order number as your transfer reference. We pack after
                verifying receipt of payment.
              </p>
            )}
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
            <h2>{page === "contact" ? "Shop details" : "Visit or call"}</h2>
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
