"use client";
import { useEffect, useState } from "react";
import {
  Monitor,
  Store,
  Boxes,
  ReceiptText,
  ChartNoAxesCombined,
  RotateCcw,
  Minus,
  Plus,
  ArrowRight,
  Check,
  Coffee,
  Leaf,
  Citrus,
} from "lucide-react";
const modes = [
  [
    Monitor,
    "Point of sale",
    "Try a counter sale.",
    "Add items to the basket and complete a sample sale. Then check the online store to see what’s left.",
  ],
  [
    Store,
    "Online store",
    "Your shelf, online.",
    "Your website draws from the same stock as your register. When the last item sells, shoppers see that it’s sold out.",
  ],
  [
    Boxes,
    "Inventory",
    "Count it once.",
    "Track stock across the counter and the website. Try adding a delivery, then check the new quantities in the store.",
  ],
  [
    ReceiptText,
    "Receipts",
    "A record of every sale.",
    "Print your shop name, products, payment and change on a thermal receipt. Your latest sample receipt appears here.",
  ],
  [
    ChartNoAxesCombined,
    "Reports",
    "See what sold.",
    "Check the day’s sales and quantities by product. Run a few sample sales to build your report.",
  ],
];
const products = [
  [Leaf, "Ceylon tea", 850],
  [Coffee, "Ground coffee", 1450],
  [Citrus, "Orange marmalade", 620],
];
const initial = [5, 3, 2];
const empty = [0, 0, 0];
const rs = (n) => "Rs. " + n.toLocaleString("en-US");
const amount = (qty) => qty.reduce((t, n, i) => t + n * products[i][2], 0);
export default function ShopDemo() {
  const [mode, select] = useState(0),
    [stock, setStock] = useState(initial),
    [cart, setCart] = useState(empty),
    [history, save] = useState([]);
  useEffect(() => {
    function navigate() {
      const hash = location.hash;
      if (hash === "#storefront") select(1);
      if (hash === "#features") select(0);
    }
    function onLink(e) {
      const anchor = e.target.closest("a");
      if (!anchor) return;
      anchor.closest("details.cr-menu")?.removeAttribute("open");
      if (anchor.hash === location.hash) navigate();
    }
    navigate();
    window.addEventListener("hashchange", navigate);
    document.addEventListener("click", onLink);
    return () => {
      window.removeEventListener("hashchange", navigate);
      document.removeEventListener("click", onLink);
    };
  }, []);
  const total = amount(cart),
    latest = history.at(-1);
  const sold = products.map((_, i) => history.reduce((t, s) => t + s[i], 0));
  function adjust(i, n) {
    setCart(
      cart.map((q, j) =>
        i === j ? Math.max(0, Math.min(q + n, stock[j])) : q,
      ),
    );
  }
  function checkout() {
    if (!total) return;
    setStock(stock.map((s, i) => s - cart[i]));
    save([...history, cart]);
    setCart(empty);
    select(3);
  }
  function reset() {
    setStock(initial);
    setCart(empty);
    save([]);
    select(0);
  }
  return (
    <section id="features" className="cr-demo">
      <div className="cr-band">
        <div
          className="cr-wrap"
          role="group"
          aria-label="Explore SwiftPOS features"
        >
          {modes.map(([Icon, title], i) => (
            <button
              key={title}
              aria-pressed={mode === i}
              onClick={() => select(i)}
            >
              <Icon />
              {title}
            </button>
          ))}
        </div>
      </div>
      <div className="cr-wrap cr-tour" id="storefront">
        <div>
          <div className="cr-label">Interactive demo · SwiftPOS</div>
          <h2>{modes[mode][2]}</h2>
          <p>{modes[mode][3]}</p>
          <button
            className="cr-more"
            onClick={() => select((mode + 1) % modes.length)}
          >
            Explore {modes[(mode + 1) % modes.length][1].toLowerCase()}{" "}
            <ArrowRight size={19} />
          </button>
        </div>
        <div className="cr-terminal">
          <div className="cr-screenhead">
            <b>Island Pantry / {modes[mode][1]}</b>
            <button onClick={reset}>
              <RotateCcw size={15} /> Reset
            </button>
          </div>
          <div className="cr-screen" key={mode}>
            {mode === 3 ? (
              latest ? (
                <>
                  <div className="cr-sale">
                    <Check /> Sale completed · #
                    {String(history.length).padStart(3, "0")}
                  </div>
                  {latest.map(
                    (q, i) =>
                      q > 0 && (
                        <div className="cr-line" key={i}>
                          {q} × {products[i][1]} <b>{rs(products[i][2] * q)}</b>
                        </div>
                      ),
                  )}
                  <div className="cr-line">
                    Cash paid <b>{rs(amount(latest))}</b>
                  </div>
                  <button className="cr-btn" onClick={() => select(1)}>
                    View online stock <ArrowRight />
                  </button>
                </>
              ) : (
                <div className="cr-empty">
                  <ReceiptText size={42} />
                  Complete a sample sale to see your receipt.
                  <button className="cr-btn" onClick={() => select(0)}>
                    Open register
                  </button>
                </div>
              )
            ) : (
              <>
                {products.map(([Icon, name, price], i) => (
                  <div className="cr-line" key={name}>
                    <Icon />
                    <div>
                      <b>{name}</b>
                      <small>
                        {rs(price)} · {stock[i]} left
                      </small>
                    </div>
                    {mode === 0 ? (
                      <div className="cr-step">
                        <button
                          aria-label={"Remove " + name}
                          onClick={() => adjust(i, -1)}
                          disabled={!cart[i]}
                        >
                          <Minus />
                        </button>
                        {cart[i]}
                        <button
                          aria-label={"Add " + name}
                          onClick={() => adjust(i, 1)}
                          disabled={cart[i] >= stock[i]}
                        >
                          <Plus />
                        </button>
                      </div>
                    ) : mode === 1 ? (
                      <b>{stock[i] ? "In stock" : "Sold out"}</b>
                    ) : mode === 2 ? (
                      <button
                        className="cr-restock"
                        onClick={() =>
                          setStock(stock.map((q, j) => (i === j ? q + 1 : q)))
                        }
                      >
                        + Restock
                      </button>
                    ) : (
                      <b>{sold[i]} sold</b>
                    )}
                  </div>
                ))}
                {mode === 0 ? (
                  <button
                    className="cr-btn"
                    disabled={!total}
                    onClick={checkout}
                  >
                    Complete sample sale · {rs(total)}
                  </button>
                ) : mode === 4 ? (
                  <div className="cr-line">
                    {history.length} sales <b>{rs(amount(sold))}</b>
                  </div>
                ) : (
                  <button className="cr-btn" onClick={() => select(0)}>
                    Open register <ArrowRight />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
