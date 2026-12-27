"use client";
import { blocks, blockOrder, defaultMenu, destinations } from "./catalog.mjs";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
const field =
  "w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm bg-white dark:bg-gray-900 dark:text-white";
export function Editor({ value = {}, change, categories = [] }) {
  const order = blockOrder(value);
  function reorder(i, offset) {
    const next = order.slice();
    next.splice(i + offset, 0, ...next.splice(i, 1));
    change("order", next);
  }
  const menu = (Array.isArray(value.menu) ? value.menu : defaultMenu).filter(
    (item) => item.target !== "brands",
  );
  const targets = {
    ...Object.fromEntries(
      Object.entries(destinations).filter(([key]) => key !== "brands"),
    ),
    ...Object.fromEntries(categories.map((c) => ["category:" + c.id, c.name])),
  };
  function updateItem(i, patch) {
    change(
      "menu",
      menu.map((item, j) => (i === j ? { ...item, ...patch } : item)),
    );
  }
  function move(i, d) {
    const next = [...menu];
    next.splice(i + d, 0, ...next.splice(i, 1));
    change("menu", next);
  }
  function targetSelect(key, label) {
    return (
      <label key={key} className="text-sm">
        {label}
        <select
          className={field}
          value={value[key] || ""}
          onChange={(e) => change(key, e.target.value)}
        >
          <option value="">Automatic</option>
          {Object.entries(targets).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const reviews = value.reviews || [];
  function review(index, patch) {
    change(
      "reviews",
      reviews.map((r, i) => (i === index ? { ...r, ...patch } : r)),
    );
  }
  return (
    <div className="space-y-4 rounded-xl border border-gray-200 p-5 bg-white text-gray-900 dark:bg-gray-800 dark:text-white">
      <h3 className="font-semibold">PC Mart content</h3>
      <p className="text-sm">
        Use the hero, about and contact fields for the first slide and shop
        details. Edit the remaining sections here. Leave optional text blank for
        the theme default.
      </p>
      <details className="border-y py-4">
        <summary className="cursor-pointer font-semibold">Main menu</summary>
        <p className="text-xs my-3">
          Shared by desktop and mobile. Hidden pages and unavailable categories
          are skipped.
        </p>
        {menu.map(({ label, target }, i) => (
          <div
            key={i}
            className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] items-center mb-2"
          >
            <input
              aria-label={"Menu label " + (i + 1)}
              className={field}
              maxLength={32}
              value={label}
              onChange={(e) => updateItem(i, { label: e.target.value })}
            />
            <select
              aria-label={"Destination " + (i + 1)}
              className={field}
              value={target}
              onChange={(e) =>
                updateItem(i, {
                  target: e.target.value,
                  label: targets[e.target.value],
                })
              }
            >
              {!targets[target] && (
                <option value={target}>Unavailable category</option>
              )}
              {Object.entries(targets).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <div className="flex gap-3 text-sm">
              <button
                type="button"
                aria-label="Move up"
                disabled={!i}
                onClick={() => move(i, -1)}
              >
                Up
              </button>
              <button
                type="button"
                disabled={i === menu.length - 1}
                onClick={() => move(i, 1)}
              >
                Down
              </button>
              <button
                type="button"
                className="text-rose-500"
                onClick={() =>
                  change(
                    "menu",
                    menu.filter((_, j) => i !== j),
                  )
                }
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          className="text-violet-600 mr-4"
          disabled={menu.length >= 12}
          onClick={() =>
            change("menu", [...menu, { label: "Shop all", target: "products" }])
          }
        >
          + Add link
        </button>
        <button type="button" onClick={() => change("menu", defaultMenu)}>
          Restore default menu
        </button>
      </details>
      <details className="border-b pb-4">
        <summary className="cursor-pointer font-semibold">
          Homepage order
        </summary>
        {order.map((k, i) => (
          <div key={k} className="flex items-center gap-4 text-sm py-2">
            <span className="mr-auto">
              {i + 1}. {blocks[k]}
            </span>
            <button
              type="button"
              disabled={!i}
              className="disabled:opacity-30"
              onClick={() => reorder(i, -1)}
            >
              Up
            </button>
            <button
              type="button"
              disabled={i === order.length - 1}
              className="disabled:opacity-30"
              onClick={() => reorder(i, 1)}
            >
              Down
            </button>
          </div>
        ))}
        <button
          type="button"
          className="text-violet-500"
          onClick={() => change("order", null)}
        >
          Restore layout order
        </button>
      </details>
      <details className="border-b pb-4">
        <summary className="cursor-pointer font-semibold">
          Custom promotion banners
        </summary>
        <p className="text-sm my-2">
          Enter a headline to replace an automatic product deal. Clear it to use
          the next POS deal again.
        </p>
        {[1, 2].map((i) => (
          <fieldset key={i} className="grid sm:grid-cols-2 gap-3 mb-3">
            <legend className="font-semibold">Banner {i}</legend>
            {["Headline", "Label", "Button", "Image URL"].map((label) => {
              const key = "banner" + i + label.replace(" ", "");
              return (
                <label className="text-sm" key={key}>
                  {label}
                  <input
                    className={field}
                    value={value[key] || ""}
                    onChange={(e) => change(key, e.target.value)}
                  />
                </label>
              );
            })}
            {targetSelect("banner" + i + "Target", "Link destination")}
          </fieldset>
        ))}
      </details>
      <div className="flex flex-wrap gap-5">
        {[
          ["feedback", "Reviews"],
          ["guidance", "Buying advice"],
          ["gaming", "Gaming slide"],
          ["repairSlide", "Repair slide"],
          ["autoNews", "Automatic announcements"],
          ["brandStrip", "Brand strip"],
          ["business", "Business quotes"],
          ["repairs", "Repairs"],
          ["promos", "Promotions"],
        ].map(([k, label]) => (
          <label key={k}>
            <input
              type="checkbox"
              checked={value[k] !== false}
              onChange={(e) => change(k, e.target.checked)}
            />{" "}
            {label}
          </label>
        ))}
      </div>
      {Object.entries({
        "Announcements and slider": {
          announcement2: "Second announcement",
          announcement3: "Third announcement",

          repairNotice: "Repair message",
          repairSlideLabel: "Repair slide label",
          repairSlideTitle: "Repair slide heading",
          repairSlideCopy: "Repair slide text",
          gamingLabel: "Gaming label",
          gamingTitle: "Gaming heading",
          gamingCopy: "Gaming text",
          gamingImage: "Gaming image URL",
          gamingButton: "Gaming button",
        },
        "Buying advice and repairs": {
          adviceLabel: "Advice label",
          adviceTitle: "Advice heading",
          advice: "Buying advice",
          callLabel: "Call button",
          repairLabel: "Repair label",
          repairTitle: "Repair heading",
          repairCopy: "Repair text",
          repairImage: "Repair image URL",
          repairButton: "Repair button",
        },
        "Business sales": {
          officeLabel: "Business label",
          officeTitle: "Business heading",
          officeCopy: "Business text",
          officeButton: "Quote button",
          officeImage: "Business image URL",
        },
        "Products and promotions": {
          categoryHeading: "Category heading",
          picksTitle: "Our picks heading",
          latestTitle: "New arrivals heading",
          promoLabel: "Savings label",
          promoButton: "Deal button",
          promoTitle1: "First offer heading",
          promoTitle2: "Second offer heading",
          brandsTitle: "Brand heading",
        },
        "Footer and reviews": {
          footerText: "Footer description",
          reviewHeading: "Review heading",
          reviewPrompt: "Review invitation",
          courier: "Delivery company",
        },
      }).map(([title, fields]) => (
        <details className="border-t pt-3" key={title}>
          <summary className="cursor-pointer font-semibold">{title}</summary>
          {fields.picksTitle && (
            <p className="my-2 text-sm">
              New arrivals use the latest visible products. Mark items Featured
              in Products to curate picks. Otherwise in-stock items appear
              automatically. Set a higher compare-at price to create deals.
            </p>
          )}
          <div className="grid sm:grid-cols-2 gap-3 mt-3">
            {fields.gamingTitle && (
              <>
                {targetSelect("heroTarget", "First slide destination")}
                {targetSelect("gamingTarget", "Gaming destination")}
              </>
            )}
            {Object.entries(fields).map(([k, label]) => (
              <label key={k} className="text-sm">
                {label}
                <textarea
                  rows={/Copy$|^advice$/.test(k) ? 3 : 1}
                  className={field}
                  value={value[k] || ""}
                  onChange={(e) => change(k, e.target.value)}
                />
              </label>
            ))}
          </div>
        </details>
      ))}
      <details>
        <summary className="cursor-pointer font-semibold">
          Delivery, policies and FAQs
        </summary>
        <p className="text-sm my-3">
          Start each section with a heading on its own line. Separate sections
          with an empty line.
        </p>
        {["delivery", "returns", "terms", "privacy", "faq"].map((k) => (
          <label className="block capitalize" key={k}>
            {k}
            <textarea
              rows={4}
              className={field}
              value={value[k + "Text"] || ""}
              onChange={(e) => change(k + "Text", e.target.value)}
            />
          </label>
        ))}
      </details>
      <h4 className="font-semibold">Homepage reviews</h4>
      {reviews.map((r, i) => (
        <div key={i} className="space-y-2">
          <input
            className={field}
            aria-label="Reviewer"
            placeholder="Public display name"
            value={r.name}
            onChange={(e) => review(i, { name: e.target.value })}
          />
          <textarea
            className={field}
            aria-label="Review"
            placeholder="Customer quote approved for publication"
            value={r.quote}
            onChange={(e) => review(i, { quote: e.target.value })}
          />
          <select
            className={field}
            value={r.rating}
            onChange={(e) => review(i, { rating: e.target.value })}
          >
            <option value="">No rating</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <button
            type="button"
            className="text-red-500"
            onClick={() =>
              change(
                "reviews",
                reviews.filter((_, j) => j !== i),
              )
            }
          >
            Remove review
          </button>
        </div>
      ))}
      <button
        type="button"
        className="text-violet-600 font-semibold"
        onClick={() =>
          change("reviews", [...reviews, { name: "", quote: "", rating: "" }])
        }
      >
        + Add review
      </button>
    </div>
  );
}
export function OnlineInbox({ orders, enquiries, shop }) {
  const [rows, set] = useState(orders),
    [messages, list] = useState(enquiries),
    [error, warn] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    set(orders);
    list(enquiries);
  }, [orders, enquiries]);
  async function update(row, patch, question) {
    wait(true);
    warn("");
    try {
      const query = createClient()
        .from(question ? "storefront_enquiries" : "storefront_orders")
        .update(patch)
        .eq("shop_id", shop.id)
        .eq("id", row.id);
      if (row.buyer_id && !question)
        query.eq("status", row.status).eq("payment_status", row.payment_status);
      const { error } = await query.select("id").single();
      if (error) throw error;
      const apply = (items) =>
        items.map((r) => (r.id === row.id ? { ...r, ...patch } : r));
      if (question) list(apply);
      else set(apply);
    } catch {
      warn("Could not save. Refresh and try again.");
    } finally {
      wait(false);
    }
  }
  return (
    <section className="bg-white dark:bg-gray-800 rounded-xl p-5 space-y-4">
      <h2 className="font-semibold">Online orders and enquiries</h2>
      <button className="text-sm underline" onClick={() => location.reload()}>
        Refresh orders
      </button>
      {error && <p role="alert">{error}</p>}
      {!rows.length && !messages.length && (
        <p>No online orders or enquiries yet.</p>
      )}
      {!!messages.length && (
        <details>
          <summary className="cursor-pointer">
            Enquiries ({messages.length})
          </summary>
          {messages.map((r) => (
            <details
              className="rounded-xl border border-slate-200 dark:border-white/10 p-4 space-y-2 break-words open:bg-slate-50 dark:open:bg-white/5"
              key={r.id}
            >
              <summary className="cursor-pointer">
                {r.kind} · {r.company || r.name} ·{" "}
                {r.closed ? "Closed" : "Open"}
              </summary>
              <p>
                {r.name} · {r.phone}
              </p>
              <p className="whitespace-pre-line">{r.message}</p>
              <button
                disabled={busy}
                className="text-violet-600"
                onClick={() => update(r, { closed: !r.closed }, true)}
              >
                {r.closed ? "Reopen" : "Close enquiry"}
              </button>
            </details>
          ))}
        </details>
      )}
      {rows.map((r) => (
        <details
          className="rounded-xl border border-slate-200 dark:border-white/10 p-4 space-y-2 break-words open:bg-slate-50 dark:open:bg-white/5"
          key={r.id}
        >
          <summary className="cursor-pointer font-semibold py-1">
            #{r.order_number} · {r.customer_name} · {r.status} · {shop.currency}{" "}
            {r.total}{" "}
            {r.slip_received_at && r.status === "pending" && (
              <span className="rounded-full bg-amber-100 text-amber-900 px-2 text-xs">
                Review receipt
              </span>
            )}
          </summary>
          <p className="text-sm mt-3">
            {new Date(r.created_at).toLocaleString("en-GB", {
              timeZone: "Asia/Colombo",
            })}
          </p>
          {r.slip_received_at && (
            <a
              className="inline-block text-violet-600 dark:text-violet-300 my-2 underline"
              href={"/api/online-orders/slip?id=" + r.id}
            >
              Download transfer receipt
            </a>
          )}
          <p>
            <a href={"tel:" + r.customer_phone}>{r.customer_phone}</a> ·{" "}
            {r.customer_address}
          </p>
          <p>{r.delivery_notes}</p>
          {r.items?.map((item, i) => (
            <p key={i}>
              {item.quantity} × {item.product_name} {item.variant_name} ·{" "}
              {item.total}
            </p>
          ))}
          <p>
            {r.payment_method?.replaceAll("_", " ")} · {r.payment_status}
          </p>
          {r.buyer_id ? (
            <div className="space-y-3 py-3 [&_button:not(.text-rose-600)]:rounded-lg [&_button:not(.text-rose-600)]:px-4 [&_button:not(.text-rose-600)]:py-2 [&_button:not(.text-rose-600)]:bg-violet-600 [&_button:not(.text-rose-600)]:text-white">
              <p>{r.customer_email}</p>
              {r.tracking_number && <p>Tracking number {r.tracking_number}</p>}
              {r.status === "pending" && (
                <>
                  <p>
                    Check your bank for {shop.currency} {r.total} with reference
                    #{r.order_number}. The buyer pays the courier separately.
                  </p>
                  <button
                    className="rounded-lg bg-emerald-700 text-white px-4 py-2"
                    disabled={busy}
                    onClick={() => {
                      if (
                        confirm(
                          "Have you verified the full deposit for #" +
                            r.order_number +
                            " in your bank account?",
                        )
                      )
                        update(r, {
                          payment_status: "paid",
                          status: "confirmed",
                        });
                    }}
                  >
                    Verify bank payment
                  </button>
                  <button
                    className="block text-rose-600"
                    disabled={busy}
                    onClick={() => {
                      if (
                        confirm("Cancel this unpaid order and restore stock?")
                      )
                        update(r, { status: "cancelled" });
                    }}
                  >
                    Cancel unpaid order
                  </button>
                </>
              )}
              {r.payment_status === "paid" && (
                <>
                  {r.status === "confirmed" && (
                    <button
                      disabled={busy}
                      onClick={() => update(r, { status: "preparing" })}
                    >
                      Start packing
                    </button>
                  )}
                  {r.status === "preparing" && (
                    <button
                      disabled={busy}
                      onClick={() => update(r, { status: "ready" })}
                    >
                      Mark packed
                    </button>
                  )}
                  {r.status === "ready" && (
                    <form
                      className="space-y-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const tracking = new FormData(e.currentTarget)
                          .get("tracking")
                          .trim();
                        if (tracking)
                          update(r, {
                            tracking_number: tracking,
                            status: "shipped",
                          });
                      }}
                    >
                      <input
                        name="tracking"
                        required
                        maxLength={100}
                        className={field}
                        placeholder="Courier tracking number"
                      />
                      <button disabled={busy}>Mark as shipped</button>
                    </form>
                  )}
                  {r.status === "shipped" && (
                    <button
                      disabled={busy}
                      onClick={() => update(r, { status: "delivered" })}
                    >
                      Mark delivered
                    </button>
                  )}
                </>
              )}
            </div>
          ) : (
            <select
              aria-label="Order status"
              disabled={busy || r.status === "cancelled"}
              className={field}
              value={r.status}
              onChange={(e) => {
                const status = e.target.value;
                if (
                  status !== "cancelled" ||
                  confirm("Cancel this order and release its reserved stock?")
                )
                  update(r, { status });
              }}
            >
              {[
                "pending",
                "confirmed",
                "preparing",
                "ready",
                "delivered",
                "cancelled",
              ].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          )}
          {r.payment_method === "cod" &&
            r.status === "delivered" &&
            r.payment_status !== "paid" && (
              <button
                disabled={busy}
                onClick={() =>
                  update(r, {
                    payment_status: "paid",
                    paid_at: new Date().toISOString(),
                  })
                }
              >
                Mark cash received
              </button>
            )}
        </details>
      ))}
    </section>
  );
}
