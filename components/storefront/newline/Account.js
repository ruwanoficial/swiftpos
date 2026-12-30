import SignupCheck from "@/components/SignupCheck"
import BuyerAccess from "./BuyerAccess"
import { submitSlip } from "./actions";
import {
  Phone,
  MessageCircle,
  Mail,
  ShoppingBag,
  MapPin,
  Package,
  Landmark,
  Clock,
  Truck,
  CircleCheck,
  CircleX,
  RefreshCw,
  UserRound,
  Upload,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { buyerSession } from "./buyerActions";
function Transfer({ shop, reference, amount, onSent }) {
  const n = shop.ts.newline || {};
  const [error, setError] = useState(""),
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
      if (result.ok) onSent();
      else setError(result.error);
    } catch {
      setError("Upload failed. Please try again or call the shop.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="transfer">
      <div>
        <h3>
          <Landmark />
          Transfer {amount}
        </h3>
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
            Contact {shop.name} {shop.phone} for bank details before
            transferring.
          </p>
        )}
        <p>
          We verify the deposit before packing. Pay the courier directly on
          arrival.
        </p>
      </div>
      <form className="fields" onSubmit={upload}>
        <h3>
          <Upload />
          Already paid?
        </h3>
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
    </div>
  );
}
export default function Account({
  shop,
  url,
  money,
  products,
  checkout = false,
}) {
  const [sent,setSent]=useState(false)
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
      <section className="buyer-area">
        <div className="buyer-heading">
          <div>
            <h1>My orders</h1>
            <p>{shop.buyer}</p>
          </div>
          <div className="buyer-actions">
            <button onClick={() => router.refresh()}>
              <RefreshCw />
              Refresh
            </button>
            <button disabled={busy} onClick={() => run("logout")}>
              Sign out
            </button>
          </div>
        </div>
        {notice && <p role="alert">{notice}</p>}
        {shop.history?.length ? (
          shop.history.map((order) => (
            <BuyerOrder
              key={order.order_number}
              order={order}
              shop={shop}
              money={money}
              products={products}
            />
          ))
        ) : (
          <div className="buyer-order">
            <h2>
              {shop.history === null
                ? "Couldn’t load your orders"
                : "No orders yet"}
            </h2>
            <p>
              {shop.history === null
                ? "Try refreshing or contact us for help."
                : "Once you reserve an item, you can upload your receipt and follow delivery here."}
            </p>
            <BuyerHelp shop={shop} />
          </div>
        )}
        <a className="link" href={url("products")}>
          Continue shopping
        </a>
      </section>
    );
  const signup = mode === "register";
  return (
    <section className="buyer-login">
      <form
        className="fields buyer-order"
        onSubmit={(e) => {
          e.preventDefault();
          run(mode, Object.fromEntries(new FormData(e.currentTarget)));
        }}
      >
        <UserRound />
        <h1>{signup ? "Create account" : "Sign in"}</h1>
        <p>
          {checkout
            ? "Your cart is saved. Continue to enter delivery details and pay by bank transfer."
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
        {signup&&<SignupCheck shopId={shop.id} onReady={setSent}/>}
        {notice && <p role="status">{notice}</p>}
        <button hidden={signup&&!sent} disabled={busy||(signup&&!sent)} className="primary">
          {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
        </button>
        <button
          type="button"
          className="link"
          disabled={busy}
          onClick={() => {
            setSent(false);setMode(signup ? "login" : "register");
            setNotice("");
          }}
        >
          {signup
            ? "Already registered? Sign in"
            : "New customer? Create account"}
        </button>
      </form>
      <BuyerAccess shopId={shop.id}/>
      <BuyerHelp shop={shop} />
    </section>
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
export function BuyerHelp({ shop, reference }) {
  const phone = shop.phone || shop.whatsapp;
  const wa = shop.whatsapp?.replace(/\D/g, "").replace(/^0(?=\d{9}$)/, "94");
  const text =
    "Hi " +
    shop.name +
    ", I have a question about " +
    (reference ? "order #" + reference : "ordering from your shop") +
    ".";
  if (!phone && !shop.email && !wa) return null;
  return (
    <aside className="buyer-help">
      <div>
        <strong>Need a hand?</strong>
        <p>
          {reference
            ? "Ask about payment, delivery or a change to your order."
            : "Ask us about stock, product details or how to pay."}
        </p>
      </div>
      <div className="buyer-actions">
        {phone && (
          <a href={"tel:" + phone}>
            <Phone />
            Call {phone}
          </a>
        )}
        {wa && (
          <a
            href={"https://wa.me/" + wa + "?text=" + encodeURIComponent(text)}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle />
            Message on WhatsApp
          </a>
        )}
        {!wa && shop.email && (
          <a href={"mailto:" + shop.email}>
            <Mail />
            Email the shop
          </a>
        )}
      </div>
    </aside>
  );
}
const states = {
  pending: [
    "Awaiting transfer",
    "Your items are reserved. Transfer the product total below and upload your bank receipt.",
  ],
  review: [
    "Checking payment",
    "We received your receipt. Please don’t transfer again. We’ll start packing once we verify the deposit.",
  ],
  confirmed: [
    "Payment verified",
    "Your payment is confirmed. Our team will prepare your order.",
  ],
  preparing: ["Packing", "We’re preparing your items for the courier."],
  ready: ["Packed", "Your parcel is ready for courier collection."],
  shipped: [
    "Shipped",
    "Your parcel is on the way. Pay only the delivery charge to the courier.",
  ],
  delivered: [
    "Delivered",
    "Thank you for shopping with us. Contact us below if you need help with your purchase.",
  ],
  cancelled: [
    "Cancelled",
    "This order is closed. If you already transferred money, please contact us with your reference.",
  ],
};
export function BuyerOrder({ shop, order: o, money, products = [] }) {
  const [sent, setSent] = useState(false);
  const state =
    o.status === "pending" && (sent || o.slip_received_at)
      ? "review"
      : o.status;
  const [label, note] = states[state] || [
    o.status,
    "Contact the shop for an update.",
  ];
  const Icon =
    state === "cancelled"
      ? CircleX
      : state === "shipped"
        ? Truck
        : state === "pending"
          ? Landmark
          : state === "review"
            ? Clock
            : state === "delivered"
              ? CircleCheck
              : Package;
  return (
    <article className="buyer-order" id={"order-" + o.order_number}>
      <div className="buyer-heading">
        <div>
          <small>
            {o.created_at
              ? new Date(o.created_at).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  timeZone: "Asia/Colombo",
                })
              : "Order reference"}
          </small>
          <h2>#{o.order_number}</h2>
        </div>
        <span className={"buyer-badge " + state} role="status">
          <Icon />
          {label}
        </span>
      </div>
      <p>{note}</p>
      {o.status !== "cancelled" && <OrderProgress status={o.status} />}
      <div className="buyer-grid">
        <section>
          <h3>
            <ShoppingBag />
            Order summary
          </h3>
          {o.items?.map((item, i) => {
            const image = products.find((p) => p.id === item.product_id)
              ?.images?.[0];
            return (
              <div key={i} className="buyer-line">
                {image ? (
                  <img src={image} alt="" loading="lazy" />
                ) : (
                  <Package />
                )}
                <div>
                  {item.product_name}
                  <small>
                    {item.variant_name && item.variant_name + " · "}Qty{" "}
                    {item.quantity}
                    {item.unit_price != null && " × " + money(item.unit_price)}
                  </small>
                </div>
                {item.total != null && <b>{money(item.total)}</b>}
              </div>
            );
          })}
          <div className="buyer-total">
            <span>Product total</span>
            <b>{money(o.total)}</b>
          </div>
          <small>
            Bank transfer ·{" "}
            {o.payment_status === "paid"
              ? "Paid"
              : state === "cancelled"
                ? "Cancelled"
                : state === "review"
                  ? "Under review"
                  : "Unpaid"}
          </small>
        </section>
        <section>
          <h3>
            <MapPin />
            Delivery details
          </h3>
          <strong>{o.customer_name}</strong>
          <p>{o.customer_address}</p>
          <p>{o.customer_phone}</p>
          {o.tracking_number ? (
            <div className="buyer-tracking">
              <Truck />
              Tracking number <b>{o.tracking_number}</b>
            </div>
          ) : (
            o.status !== "cancelled" && (
              <small>
                Pay the courier separately on arrival. Your tracking number will
                appear here after dispatch.
              </small>
            )
          )}
        </section>
      </div>
      {state === "pending" && o.payment_status === "pending" && (
        <Transfer
          shop={shop}
          reference={o.order_number}
          amount={money(o.total)}
          onSent={() => setSent(true)}
        />
      )}
      <BuyerHelp shop={shop} reference={o.order_number} />
    </article>
  );
}
