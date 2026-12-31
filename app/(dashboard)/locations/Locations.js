"use client";
import { useState, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { useSessionStore } from "@/lib/store/session-store";
import { useCartStore } from "@/lib/store/cart-store";
import { Store, ArrowRightLeft, Users, Package, Plus } from "lucide-react";
import { formatCurrency } from "@/lib/utils/format";

const field =
  "w-full min-w-0 mt-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2.5 bg-white dark:bg-slate-900";
const button =
  "rounded-xl px-4 py-2.5 font-semibold bg-blue-700 text-white disabled:opacity-50";
const panel =
  "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4";
export default function Locations({
  ctx,
  items,
  stock,
  staff,
  assignments,
  logs,
  totals,
}) {
  const { locations, active } = ctx;
  const main = locations.find((l) => l.is_default);
  const [edit, setEdit] = useState(null),
    [query, search] = useState(""),
    [selected, select] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const rows = useMemo(
    () =>
      new Map(
        stock.map((s) => [s.location_id + (s.variant_id || s.product_id), s]),
      ),
    [stock],
  );
  const matches = items
    .filter((i) =>
      (i.name + " " + (i.sku || ""))
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
    .slice(0, 60);
  const item = matches.find((i) => i.id === selected) || matches[0];
  const options = locations.map((l) => (
    <option key={l.id} value={l.id}>
      {l.name}
    </option>
  ));
  async function run(op, d) {
    if (busy) return;
    setError("");
    const cart = useCartStore.getState();
    if (
      op === "switch" &&
      (useSessionStore.getState().session ||
        cart.items.length ||
        cart.heldOrders.length)
    ) {
      setError(
        "Finish open and held carts and close the register session before switching.",
      );
      return;
    }
    setBusy(true);
    try {
      const { error } = await createClient().rpc("branch_action", { op, d });
      if (error) throw error;
      window.location.reload();
    } catch (e) {
      setError(e.message || "Could not save changes.");
      setBusy(false);
    }
  }
  function submit(op, extra = {}) {
    return (e) => {
      e.preventDefault();
      run(op, {
        ...Object.fromEntries(new FormData(e.currentTarget)),
        ...extra,
      });
    };
  }
  const sku = item && { product: item.product, variant: item.variant };
  return (
    <div className="mx-auto max-w-6xl p-4 md:p-7 space-y-6 text-sm text-slate-900 dark:text-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Store locations</h1>
          <p className="mt-1 opacity-75">
            {locations.length} of {ctx.limit ?? 1} {(ctx.limit ?? 1) === 1 ? "location" : "locations"} · Today across all
            stores{" "}
            {formatCurrency(Object.values(totals).reduce((a, b) => a + b, 0))}
          </p>
        </div>
        <button
          disabled={busy || locations.length >= (ctx.limit ?? 1)}
          className={button}
          onClick={() => setEdit({})}
        >
          <Plus className="inline" size={16} /> Add location
        </button>
      </header>
      {ctx.limit === 1 && <p>Add more locations with <a className="underline" href="/billing">Pro and Enterprise</a>.</p>}
      {error && (
        <p
          role="alert"
          className="sticky top-2 z-10 rounded-xl bg-red-100 text-red-900 p-4"
        >
          {error}
        </p>
      )}
      {edit && (
        <form
          key={edit.id || "new"}
          onSubmit={submit(edit.id ? "edit" : "create", { location: edit.id })}
          className={panel}
        >
          <h2 className="text-lg font-bold">
            {edit.id ? "Edit location" : "New location"}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {["name", "address", "phone", "manager"].map((k) => (
              <label key={k} className="capitalize">
                {k}
                <input
                  required={k === "name"}
                  maxLength={k === "name" ? 80 : 240}
                  className={field}
                  name={k}
                  defaultValue={edit[k] ?? edit[k + "_name"] ?? ""}
                />
              </label>
            ))}
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="publish"
              defaultChecked={edit.show_on_contact}
            />{" "}
            Show this name, address and phone on the website contact page
          </label>
          <button disabled={busy} className={button}>
            Save location
          </button>
          <button type="button" className="ml-5" onClick={() => setEdit(null)}>
            Cancel
          </button>
        </form>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {locations.map((l) => (
          <article
            key={l.id}
            className={panel + (active === l.id ? " ring-2 ring-blue-500" : "")}
          >
            <div className="flex items-center gap-2">
              <Store size={19} />
              <h2 className="font-semibold text-lg break-all">{l.name}</h2>
              <button
                className="ml-auto underline"
                onClick={() => {
                  setEdit(l);
                  document.querySelector(".owner-workspace")?.scrollTo(0, 0);
                }}
              >
                Edit
              </button>
            </div>
            <p className="break-words opacity-75">
              {[l.address, l.phone, l.manager_name]
                .filter(Boolean)
                .join(" · ") || "No contact details yet"}
            </p>
            <div>
              <span className="text-xs opacity-70">Today's sales</span>
              <p className="text-xl font-bold">
                {formatCurrency(totals[l.id])}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 items-center">
              {active === l.id ? (
                <strong className="text-blue-600 dark:text-blue-300">
                  Current location
                </strong>
              ) : (
                <button
                  className={button}
                  disabled={busy}
                  onClick={() => run("switch", { location: l.id })}
                >
                  Switch here
                </button>
              )}
              {l.is_default && <span>Online store</span>}
            </div>
          </article>
        ))}
      </div>
      <section className={panel}>
        <h2 className="font-bold text-lg">
          <Package className="inline mr-2" />
          Stock & pricing
        </h2>
        <p>
          Products and base prices are shared. Product edits, purchases and
          online orders use {main.name}. New locations start with zero stock.
          Leave a local price blank to use the shared price.
        </p>
        {items.length ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <label>
                Search by name or SKU
                <input
                  className={field}
                  value={query}
                  onChange={(e) => {
                    search(e.target.value);
                    select("");
                  }}
                />
              </label>
              <label>
                Product or variant
                <select
                  className={field}
                  value={item?.id || ""}
                  onChange={(e) => select(e.target.value)}
                >
                  {matches.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} {i.sku}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {!item ? (
              <p>No matching products</p>
            ) : (
              <>
                {locations.map((l) => {
                  const row = rows.get(l.id + item.id);
                  return (
                    <div
                      key={l.id + item.id}
                      className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-700 pt-3"
                    >
                      <div>
                        <strong>{l.name}</strong>
                        <p>
                          {item.track_stock
                            ? (l.is_default
                                ? item.stock_quantity
                                : (row?.quantity ?? 0)) + " in stock"
                            : "Untracked"}{" "}
                          · {formatCurrency(row?.price ?? item.selling_price)}
                        </p>
                      </div>
                      {!l.is_default && (
                        <form
                          className="flex items-center gap-2"
                          onSubmit={submit("price", { ...sku, location: l.id })}
                        >
                          <input
                            name="price"
                            aria-label={l.name + " price"}
                            className={field + " max-w-36"}
                            defaultValue={row?.price ?? ""}
                            placeholder="Shared price"
                            type="number"
                            min="0"
                            step=".01"
                          />
                          <button disabled={busy} className="font-bold">
                            Save
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
                {item.track_stock && locations.length > 1 && (
                  <form
                    key={item.id}
                    onSubmit={submit("transfer", sku)}
                    className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 items-end"
                  >
                    <label>
                      From
                      <select
                        name="location"
                        className={field}
                        defaultValue={active}
                      >
                        {options}
                      </select>
                    </label>
                    <label>
                      To
                      <select
                        name="to"
                        defaultValue={locations.find((l) => l.id !== active).id}
                        className={field}
                      >
                        {options}
                      </select>
                    </label>
                    <label>
                      Units
                      <input
                        required
                        name="quantity"
                        className={field}
                        type="number"
                        min="1"
                      />
                    </label>
                    <button disabled={busy} className={button}>
                      <ArrowRightLeft size={16} className="inline mr-2" />
                      Transfer
                    </button>
                  </form>
                )}
              </>
            )}
          </>
        ) : (
          <a className="underline" href="/products">
            Add your first product
          </a>
        )}
      </section>
      <section className={panel}>
        <h2 className="font-bold text-lg">
          <Users className="inline mr-2" />
          Staff assignments
        </h2>
        <p>
          Each staff member works at one location. Close their register before
          moving them.
        </p>
        {staff.length ? (
          staff.map((u) => (
            <form
              className="flex flex-wrap gap-3 items-center"
              key={u.id}
              onSubmit={submit("assign", { user: u.id })}
            >
              <span className="mr-auto">
                {u.full_name} · {u.role}
              </span>
              <select
                aria-label={u.full_name + " location"}
                className={field + " max-w-56"}
                name="location"
                defaultValue={
                  assignments.find((a) => a.user_id === u.id)?.location_id ||
                  main.id
                }
              >
                {options}
              </select>
              <button className={button} disabled={busy}>
                Assign
              </button>
            </form>
          ))
        ) : (
          <a href="/staff" className="underline">
            Manage staff
          </a>
        )}
      </section>
      <section className={panel}>
        <h2 className="font-bold text-lg">Recent transfers</h2>
        {logs.length ? (
          logs.map((r) => (
            <div key={r.id} className="border-t pt-3">
              <strong>
                {-r.quantity} × {r.products?.name} {r.product_variants?.name}
              </strong>
              <p>
                {locations.find((l) => l.id === r.location_id)?.name} ·{" "}
                {r.notes} ·{" "}
                {new Date(r.created_at).toLocaleString("en-GB", {
                  timeZone: "Asia/Colombo",
                })}
              </p>
            </div>
          ))
        ) : (
          <p>Stock movements between locations will appear here.</p>
        )}
      </section>
    </div>
  );
}
