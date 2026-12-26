"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
const field =
  "w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm bg-white dark:bg-gray-900 dark:text-white";
export function Editor({ value = {}, change }) {
  const reviews = value.reviews || [];
  function review(index, patch) {
    change(
      "reviews",
      reviews.map((r, i) => (i === index ? { ...r, ...patch } : r)),
    );
  }
  return (
    <div className="space-y-4 rounded-xl border border-gray-200 p-5 bg-white text-gray-900 dark:bg-gray-800 dark:text-white">
      <h3 className="font-semibold">Newline content</h3>
      <p className="text-sm">
        Use the hero, about and contact fields for the first slide and shop
        details. Edit the remaining sections here. Leave optional text blank for
        the theme default.
      </p>
      <div className="flex flex-wrap gap-5">
        {[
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
      <div className="grid sm:grid-cols-2 gap-3">
        {Object.entries({
          courier: "Delivery company",
          announcement2: "Second announcement",
          announcement3: "Third announcement",
          adviceTitle: "Advice heading",
          advice: "Buying advice",
          repairTitle: "Repair heading",
          repairCopy: "Repair text",
          repairImage: "Repair image URL",
          gamingTitle: "Gaming heading",
          gamingCopy: "Gaming text",
          gamingImage: "Gaming image URL",
          officeTitle: "Business heading",
          officeCopy: "Business text",
        }).map(([k, label]) => (
          <label key={k} className="text-sm">
            {label}
            <input
              className={field}
              value={value[k] || ""}
              onChange={(e) => change(k, e.target.value)}
            />
          </label>
        ))}
      </div>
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
  async function update(row, patch, question) {
    wait(true);
    warn("");
    try {
      const { error } = await createClient()
        .from(question ? "storefront_enquiries" : "storefront_orders")
        .update(patch)
        .eq("shop_id", shop.id)
        .eq("id", row.id)
        .select("id")
        .single();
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
      {error && <p role="alert">{error}</p>}
      {!rows.length && !messages.length && (
        <p>No online orders or enquiries yet.</p>
      )}
      {messages.map((r) => (
        <details className="border-t pt-3" key={r.id}>
          <summary className="cursor-pointer">
            {r.kind} · {r.company || r.name} · {r.closed ? "Closed" : "Open"}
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
      {rows.map((r) => (
        <details className="border-t pt-3" key={r.id}>
          <summary className="cursor-pointer">
            #{r.order_number} · {r.customer_name} · {r.status} · {shop.currency}{" "}
            {r.total}
          </summary>
          <p>
            {r.customer_phone} · {r.customer_address}
          </p>
          <p>{r.delivery_notes}</p>
          {r.items?.map((item, i) => (
            <p key={i}>
              {item.quantity} × {item.product_name} {item.variant_name} ·{" "}
              {item.total}
            </p>
          ))}
          <p>
            {r.payment_method} · {r.payment_status}
          </p>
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
