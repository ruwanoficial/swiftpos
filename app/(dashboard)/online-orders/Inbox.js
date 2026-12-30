"use client";
import {updateBuyerOrder} from "./updateBuyerOrder"
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  RefreshCw,
  Settings2,
  ReceiptText,
  PackageOpen,
  PackageCheck,
  Truck,
  Search,
  ChevronDown,
  MapPin,
  ShoppingBag,
  Landmark,
  Download,
  Phone,
  MessageCircle,
} from "lucide-react";
const labels = {
  all: "All orders",
  review: "Review payment",
  unpaid: "Awaiting receipt",
  packing: "To pack",
  confirmed: "Payment verified",
  preparing: "Packing",
  ready: "Ready to ship",
  shipped: "In transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
  enquiries: "Enquiries",
};
const btn =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-white/15 px-3 py-2 bg-white dark:bg-slate-900 hover:border-violet-500 font-medium cursor-pointer max-w-full";
const primary =
  "rounded-xl bg-violet-600 text-white font-semibold px-4 py-2 hover:bg-violet-700";
const divider =
  "border-t border-slate-200 dark:border-white/10 px-4 py-5 sm:px-6 [overflow-wrap:anywhere]";
const sub = "block text-xs mt-1 text-slate-500 dark:text-slate-400";
const title = "flex items-center gap-2 font-bold capitalize";
function Contact({ phone, number, name }) {
  const digits = phone?.replace(/\D/g, "").replace(/^0(?=\d{9}$)/, "94");
  return (
    <div>
      <strong>{name}</strong>
      {digits && (
        <div className="flex flex-wrap gap-2 mt-2">
          <a className={btn} href={"tel:" + phone}>
            <Phone size={15} />
            {phone}
          </a>
          <a
            className={btn}
            href={
              "https://wa.me/" +
              digits +
              "?text=" +
              encodeURIComponent(
                "Hi " +
                  name +
                  ", we’re contacting you about " +
                  (number ? "order #" + number : "your enquiry") +
                  ".",
              )
            }
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={15} />
            WhatsApp
          </a>
        </div>
      )}
    </div>
  );
}
export function OnlineInbox({
  orders,
  enquiries,
  shop,
  term,
  tab,
  page,
  count,
  metrics,
}) {
  const router = useRouter();
  const [refreshing, start] = useTransition();
  const refresh = () => start(() => router.refresh());
  const [notice, say] = useState("");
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
    say("");
    warn("");
    try {
      if(row.buyer_id&&!question){
        if(!await updateBuyerOrder(shop.id,row.id,row.status,row.payment_status,patch))throw Error("Order changed")
      }else{
        const {error}=await createClient().from(question?"storefront_enquiries":"storefront_orders").update(patch).eq("shop_id",shop.id).eq("id",row.id).select("id").single()
        if(error)throw error
      }
      const apply = (items) =>
        items.map((r) => (r.id === row.id ? { ...r, ...patch } : r));
      if (question) list(apply);
      else set(apply);
      say(
        question
          ? "Enquiry updated."
          : "Order #" + row.order_number + " updated.",
      );
      refresh();
    } catch {
      warn("Could not save. Refresh and try again.");
      window.alert(
        "The order or enquiry may have changed. Refresh before trying again.",
      );
    } finally {
      wait(false);
    }
  }
  const questions = tab === "enquiries";
  const href = (key, n = 1, search = "") =>
    "/online-orders?" +
    new URLSearchParams({ tab: key, page: String(n), q: search });
  const money = (n) =>
    shop.currency +
    " " +
    Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
  const date = (v) =>
    new Date(v).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Colombo",
    });
  return (
    <section className="mx-auto max-w-7xl p-4 lg:p-8 space-y-5 text-sm">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Online Orders</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Review deposits, pack parcels and track dispatches.
          </p>
        </div>
        <div className="flex gap-2">
          <button className={btn} disabled={refreshing} onClick={refresh}>
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
          <Link className={btn} href="/settings?tab=storefront">
            <Settings2 size={16} />
            Storefront
          </Link>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {["review", "packing", "ready", "shipped"].map((key, i) => {
          const Icon = [ReceiptText, PackageOpen, PackageCheck, Truck][i];
          return (
            <Link
              key={key}
              href={href(key)}
              aria-current={tab === key ? "page" : undefined}
              className={
                "rounded-2xl border p-4 bg-white dark:bg-white/5 hover:border-violet-400 " +
                (tab === key
                  ? "border-violet-500 ring-1 ring-violet-500"
                  : "border-slate-200 dark:border-white/10")
              }
            >
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold tabular-nums">
                  {metrics[i] ?? "–"}
                </span>
                <Icon
                  size={22}
                  className={
                    [
                      "text-amber-500",
                      "text-violet-500",
                      "text-emerald-500",
                      "text-sky-500",
                    ][i]
                  }
                />
              </div>
              <div className="mt-2 font-medium text-slate-600 dark:text-slate-300">
                {labels[key]}
              </div>
            </Link>
          );
        })}
      </div>
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="p-4 flex flex-wrap justify-between gap-3 items-center">
          <nav className="flex gap-4 font-semibold">
            {["all", "enquiries"].map((k) => (
              <Link
                key={k}
                href={href(k)}
                className={
                  questions === (k === "enquiries")
                    ? "text-violet-600 dark:text-violet-300 border-b-2 border-violet-500 py-2"
                    : "text-slate-500 py-2"
                }
              >
                {labels[k]}
              </Link>
            ))}
          </nav>
          <form
            action="/online-orders"
            className="flex flex-wrap gap-2 items-center w-full xl:w-auto"
          >
            {questions ? (
              <input type="hidden" name="tab" value="enquiries" />
            ) : (
              <select
                aria-label="Order status filter"
                className={btn}
                name="tab"
                value={tab}
                onChange={(e) =>
                  router.push(
                    href(
                      e.target.value,
                      1,
                      e.currentTarget.form.elements.q.value,
                    ),
                  )
                }
              >
                {Object.entries(labels)
                  .filter(([k]) => k !== "enquiries")
                  .map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
              </select>
            )}
            <div className="flex flex-1 min-w-48 rounded-xl border border-slate-200 dark:border-white/15 items-center px-3 gap-2">
              <Search size={16} />
              <input
                aria-label="Search orders or enquiries"
                name="q"
                defaultValue={term}
                maxLength={80}
                className="bg-transparent py-2.5 min-w-0 flex-1"
                placeholder={
                  questions
                    ? "Customer or company"
                    : "Order, customer or tracking"
                }
              />
            </div>
            <button className={primary}>Search</button>
            {(term || tab !== "all") && (
              <Link
                href={href(questions ? "enquiries" : "all")}
                className="text-violet-500 px-2"
              >
                Reset
              </Link>
            )}
          </form>
        </div>
        {error && (
          <p className="p-4 text-rose-500" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="py-3 px-5 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          >
            {notice}
          </p>
        )}
        {!rows.length && !messages.length && (
          <div className="py-16 px-6 text-center border-t border-slate-200 dark:border-white/10">
            <PackageOpen className="mx-auto text-violet-400 mb-4" size={38} />
            <h2 className="font-bold text-lg">
              {term || tab !== "all"
                ? "No matching " + (questions ? "enquiries" : "orders")
                : "No online orders yet"}
            </h2>
            <p className="mt-2 text-slate-500">
              {term
                ? "Try another name or phone number."
                : tab === "all"
                  ? "Your customers’ website purchases will appear here."
                  : "There’s nothing in this view right now."}
            </p>
          </div>
        )}
        {messages.map((r) => (
          <details key={r.id} className={divider}>
            <summary className="cursor-pointer font-semibold">
              {r.kind} · {r.company || r.name} · {r.closed ? "Closed" : "Open"}{" "}
              <small>{date(r.created_at)}</small>
            </summary>
            <div className="space-y-3 mt-4">
              <Contact name={r.name} phone={r.phone} />
              <p className="whitespace-pre-line">{r.message}</p>
              <button
                className={btn}
                disabled={busy}
                onClick={() => update(r, { closed: !r.closed }, true)}
              >
                {r.closed ? "Reopen" : "Close enquiry"}
              </button>
            </div>
          </details>
        ))}
        {rows.map((r) => {
          const status =
            r.status === "pending"
              ? r.slip_received_at
                ? "review"
                : "unpaid"
              : r.status;
          return (
            <details
              key={r.id}
              className={
                divider + " group open:bg-slate-50 dark:open:bg-white/5"
              }
            >
              <summary className="cursor-pointer list-none grid grid-cols-2 lg:grid-cols-[1.1fr_1.1fr_1fr_1fr_22px] items-center gap-3 [&::-webkit-details-marker]:hidden">
                <div>
                  <strong className="text-violet-700 dark:text-violet-300">
                    #{r.order_number}
                  </strong>
                  <small className={sub}>{date(r.created_at)}</small>
                </div>
                <div>
                  <strong>{r.customer_name}</strong>
                  <small className={sub}>{r.customer_phone}</small>
                </div>
                <span
                  className={
                    "w-fit rounded-full px-3 py-1 text-xs font-semibold " +
                    (status === "cancelled"
                      ? "bg-rose-100 text-rose-800"
                      : r.status === "pending"
                        ? "bg-amber-100 text-amber-900"
                        : status === "delivered"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-indigo-100 text-indigo-800")
                  }
                >
                  {labels[status] || r.status}
                </span>
                <div className="text-right">
                  <strong>{money(r.total)}</strong>
                  <small className={sub}>
                    {r.payment_status === "paid"
                      ? "Paid"
                      : r.slip_received_at
                        ? "Receipt uploaded"
                        : "Unpaid"}
                  </small>
                </div>
                <ChevronDown
                  size={18}
                  className="group-open:rotate-180 mx-auto col-span-2 lg:col-span-1 transition-transform"
                />
              </summary>
              <div className="grid gap-5 lg:grid-cols-2 mt-5 pt-5 border-t border-slate-200 dark:border-white/10">
                <section className="space-y-3 min-w-0">
                  <h3 className={title}>
                    <MapPin size={17} />
                    Delivery details
                  </h3>
                  <Contact
                    name={r.customer_name}
                    phone={r.customer_phone}
                    number={r.order_number}
                  />
                  <p>{r.customer_email}</p>
                  <p>{r.customer_address}</p>
                  {r.delivery_notes && (
                    <p className="bg-amber-500/10 p-3 rounded-xl">
                      Buyer note · {r.delivery_notes}
                    </p>
                  )}
                  {r.tracking_number && (
                    <p className={title}>
                      <Truck size={18} />
                      Tracking · {r.tracking_number}
                    </p>
                  )}
                </section>
                <section className="min-w-0 space-y-3">
                  <h3 className={title}>
                    <ShoppingBag size={17} />
                    Items to pack
                  </h3>
                  {r.items?.map((item, i) => (
                    <div key={i} className="flex justify-between gap-4">
                      <div>
                        {item.product_name} {item.variant_name}
                        <small className={sub}>
                          Qty {item.quantity} ×{" "}
                          {money(item.unit_price ?? item.total / item.quantity)}
                        </small>
                      </div>
                      <b>{money(item.total)}</b>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-slate-200 dark:border-white/10 pt-3 font-bold">
                    <span>Order total</span>
                    {money(r.total)}
                  </div>
                </section>
              </div>
              <section className="mt-5 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className={title}>
                    <Landmark size={18} />
                    {r.payment_method?.replaceAll("_", " ")} ·{" "}
                    {r.payment_status}
                  </h3>
                  {r.slip_received_at && (
                    <a
                      className={btn}
                      href={"/api/online-orders/slip?id=" + r.id}
                    >
                      <Download size={16} />
                      Download receipt
                    </a>
                  )}
                </div>
                {r.buyer_id ? (
                  <div className="space-y-3 py-3 [&_button:not(.text-rose-600)]:rounded-lg [&_button:not(.text-rose-600)]:px-4 [&_button:not(.text-rose-600)]:py-2 [&_button:not(.text-rose-600)]:bg-violet-600 [&_button:not(.text-rose-600)]:text-white">
                    {r.status === "pending" && (
                      <>
                        <p>
                          {!r.slip_received_at && "No receipt uploaded. "}Check
                          your bank for {money(r.total)} with reference #
                          {r.order_number}. The buyer pays the courier
                          separately.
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
                              confirm(
                                "Cancel this unpaid order and restore stock?",
                              )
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
                            className="flex flex-wrap gap-2"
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
                              className={btn}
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
                    className={btn}
                    value={r.status}
                    onChange={(e) => {
                      const status = e.target.value;
                      if (
                        status !== "cancelled" ||
                        confirm(
                          "Cancel this order and release its reserved stock?",
                        )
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
              </section>
            </details>
          );
        })}
        <footer className="flex items-center gap-3 p-4 border-t border-slate-200 dark:border-white/10">
          <span className="mr-auto">
            {count} {questions ? "enquiries" : "orders"} · Page {page}
          </span>
          {page > 1 && (
            <Link className={btn} href={href(tab, page - 1, term)}>
              Previous
            </Link>
          )}
          {count > page * 30 && (
            <Link className={btn} href={href(tab, page + 1, term)}>
              Next
            </Link>
          )}
        </footer>
      </div>
    </section>
  );
}
