import SignupCheck from "@/components/SignupCheck"
import BuyerAccess from "./BuyerAccess"
import { useState, useEffect, useRef } from "react";
import { buyerSession } from "./buyerActions";
import { buyerPickup } from "./pickup";
import { slots, when, active } from "./market.mjs";
export default function MarketAccount({ shop, f, pack, money, url }) {
  const [sent,setSent]=useState(false)
  const [register, toggle] = useState(false),
    [busy, lock] = useState(false),
    [message, tell] = useState(""),
    [rows, set] = useState([]),
    [times, show] = useState([]);
  const key = useRef();
  async function refresh() {
    const result = await buyerPickup(shop.id);
    if (result.rows) set(result.rows);
    else tell(result.error);
  }
  useEffect(() => {
    show(slots(f));
    if (!shop.buyer) return;
    refresh();
    const timer = setInterval(refresh, 45000);
    return () => clearInterval(timer);
  }, [shop.id, shop.buyer]);
  async function run(task) {
    lock(true);
    tell("");
    try {
      const r = await task();
      if (!r.ok) return tell(r.error || r.message);
      if (!shop.buyer || r.logout) location.reload();
      else {
        key.current = null;
        await refresh();
      }
    } catch {
      tell("Connection interrupted. Check your request before trying again.");
    } finally {
      lock(false);
    }
  }
  const sum = pack.reduce((n, x) => n + x.qty * x.v.price, 0);
  return (
    <section className="fm-paper">
      <h1>Store pickup</h1>
      <p role="status">{message}</p>
      {!shop.buyer ? (<>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.target));
            run(() =>
              buyerSession(shop.id, register ? "register" : "login", data),
            );
          }}
        >
          <p>
            Sign in to request packing or check a pickup. You can use the
            shopping list without an account.
          </p>
          <input required type="email" name="email" placeholder="Email" />
          <input
            required
            type="password"
            minLength={register ? 8 : 1}
            name="password"
            placeholder="Password"
          />
          {register&&<SignupCheck shopId={shop.id} onReady={setSent}/>}
          <button hidden={register&&!sent} disabled={busy||(register&&!sent)}>
            {register ? "Create account" : "Sign in"}
          </button>
          <button type="button" onClick={() => {setSent(false);toggle(!register)}}>
            {register ? "Already registered? Sign in" : "Create an account"}
          </button>
        </form><BuyerAccess shopId={shop.id}/></>
      ) : (
        <>
          <p>
            {shop.buyer}{" "}
            <button
              onClick={() =>
                run(async () => ({
                  ...(await buyerSession(shop.id, "logout")),
                  logout: true,
                }))
              }
            >
              Sign out
            </button>
          </p>
          {rows.map((r) => (
            <article key={r.id}>
              <h3>
                #{r.id.slice(0, 8).toUpperCase()} · {r.status}
              </h3>
              {when(r.slot)} · {shop.address}
              {r.items.map((x) => (
                <p key={x.id}>
                  {x.qty} × {x.name} {x.variantName}
                </p>
              ))}
              {active.includes(r.status) && (
                <p>Collect before {when(r.expires)}. Pay at the counter.</p>
              )}
              {r.status === "requested" && (
                <button
                  disabled={busy}
                  onClick={() =>
                    confirm("Withdraw pickup request?") &&
                    run(() => buyerPickup(shop.id, "cancel", { id: r.id }))
                  }
                >
                  Withdraw request
                </button>
              )}
            </article>
          ))}
          {!rows.some((r) => active.includes(r.status)) &&
            (pack.length ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = Object.fromEntries(new FormData(e.target));
                  key.current ??= crypto.randomUUID();
                  run(() =>
                    buyerPickup(shop.id, "request", {
                      ...data,
                      id: key.current,
                      items: pack.map(({ v, qty }) => ({
                        id: v.id,
                        price: v.price,
                        qty,
                      })),
                    }),
                  );
                }}
              >
                <h2>Pack for collection</h2>
                {pack.map((x) => (
                  <p key={x.v.id}>
                    {x.qty} × {x.label}
                  </p>
                ))}
                <b>{money(sum)} · Pay in store</b>
                <p>
                  {shop.address} · Sri Lanka time. Wait for staff confirmation.
                  Items marked “Choose in store” stay on your list.
                </p>
                <input required name="customer" placeholder="Your name" />
                <input
                  required
                  type="tel"
                  name="phone"
                  placeholder="Phone number"
                  pattern="[+]?[0-9]{7,15}"
                />
                <select name="slot" required defaultValue="">
                  <option value="">
                    {times.length
                      ? "Choose a pickup time"
                      : "No slots available"}
                  </option>
                  {times.map((t) => (
                    <option key={t} value={t}>
                      {when(t)}
                    </option>
                  ))}
                </select>
                <textarea
                  name="note"
                  maxLength={500}
                  placeholder="Packing notes (optional)"
                />
                <button
                  disabled={busy || sum < (f.minimum || 0) || !times.length}
                >
                  {sum < (f.minimum || 0)
                    ? "Minimum " + money(f.minimum)
                    : "Request pickup"}
                </button>
              </form>
            ) : (
              <p>Add eligible packaged goods to your list to request pickup.</p>
            ))}
        </>
      )}
      <a href={url("wishlist")}>Back to my list</a>
    </section>
  );
}
