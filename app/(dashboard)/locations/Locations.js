"use client";
import { useState, useMemo, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/lib/store/cart-store";
import {
  Store,
  ArrowRightLeft,
  Users,
  Package,
  Plus,
  History,
  MapPin,
  Pencil,
  X,
  Search,
  ArrowRight,
  CheckCircle2,
  Globe,
  Phone,
  UserRound,
  Tags,
  ChevronRight,
} from "lucide-react";
import { formatCurrency as money } from "@/lib/utils/format";

const field =
  "w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-600 px-3 py-2.5 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-blue-500";
const btn =
  "inline-flex justify-center items-center gap-2 rounded-xl px-4 py-2.5 font-semibold bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50";
const secondary =
  "inline-flex justify-center items-center gap-2 rounded-xl px-3 py-2 font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-50";
const card =
  "rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm";
const muted = "text-slate-500 dark:text-slate-400";
const tabs = [
  ["Overview", Store],
  ["Stock & pricing", Package],
  ["Staff", Users],
  ["History", History],
];
function Dialog({ title, close, children, busy }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      className={
        card +
        " m-auto w-[min(30rem,94vw)] max-h-[90dvh] overflow-y-auto p-5 text-inherit backdrop:bg-slate-950/55 backdrop:backdrop-blur-sm"
      }
    >
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold">{title}</h2>
        <button
          className={secondary}
          disabled={busy}
          aria-label="Close"
          onClick={close}
        >
          <X size={17} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export default function Locations({
  ctx,
  items,
  stock,
  staff,
  assignments,
  logs,
  totals,
}) {
  const router = useRouter(),
    [pending, refresh] = useTransition();
  const { locations, active, current } = ctx,
    main = locations.find((l) => l.is_default),
    multiple = locations.length > 1,
    limit = ctx.limit ?? 1;
  const [tab, change] = useState(0),
    [branch, pick] = useState(active),
    [query, search] = useState(""),
    [filter, restrict] = useState("all"),
    [page, turn] = useState(0);
  const [modal, show] = useState(null),
    [saving, save] = useState(false),
    [error, warn] = useState(""),
    [notice, tell] = useState("");
  const busy = saving || pending;
  const rows = useMemo(
    () =>
      new Map(
        stock.map((s) => [s.location_id + (s.variant_id || s.product_id), s]),
      ),
    [stock],
  );
  const at = (id) => locations.find((l) => l.id === id);
  const qty = (id, i) =>
    Number(
      (id === main.id ? i.stock_quantity : rows.get(id + i.id)?.quantity) ?? 0,
    );
  const assigned = (u) =>
    assignments.find((a) => a.user_id === u.id)?.location_id ?? main.id;
  const people = staff.filter((u) => u.role !== "owner");
  const options = locations.map((l) => (
    <option key={l.id} value={l.id}>
      {l.name}
    </option>
  ));
  function go(t, id = active, f = "all") {
    change(t);
    pick(id);
    restrict(f);
    turn(0);
    search("");
    tell("");
  }
  function open(type, data = {}) {
    warn("");
    tell("");
    show({ type, ...data });
  }
  const matches = items.filter(
    (i) =>
      (i.name + " " + (i.sku || ""))
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (filter === "all" ||
        (filter === "custom"
          ? rows.get(branch + i.id)?.price != null
          : i.track_stock &&
            (filter === "empty" ? qty(branch, i) === 0 : qty(branch, i) > 0))),
  );
  const last = Math.max(0, Math.ceil(matches.length / 10) - 1),
    index = Math.min(last, page);
  async function run(op, d) {
    if (busy) return;
    const cart = useCartStore.getState();
    if (op === "switch" && cart.locationId === active && cart.items.length) {
      warn("Finish or hold the current sale in POS before switching locations.");
      return;
    }
    save(true);
    warn("");
    try {
      const { error } = await createClient().rpc("branch_action", { op, d });
      if (error) throw error;
      if (op === "switch") pick(d.location);
      show(null);
      tell(
        {
          create: "Location added. Transfer stock to get started.",
          edit: "Location details saved.",
          switch: "Active location changed.",
          assign: "Staff assignment saved.",
          price: "Price updated.",
          transfer: "Stock transferred. See History for details.",
        }[op],
      );
      refresh(() => router.refresh());
    } catch (e) {
      warn(e.message || "Unable to save changes.");
    } finally {
      save(false);
    }
  }
  const loc = modal?.loc,
    item = modal?.item,
    type = modal?.type,
    from = modal?.from,
    to = modal?.to,
    n = Number(modal?.units);
  const transferOK =
    type === "transfer" &&
    from !== to &&
    Number.isInteger(n) &&
    n > 0 &&
    n <= qty(from, item);
  const update = (data) => show({ ...modal, ...data });
  const price = item && rows.get(branch + item.id)?.price;
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (type === "transfer" && !transferOK) return;
    run(type, {
      ...data,
      location:
        type === "transfer" ? from : (loc?.id ?? data.location ?? branch),
      product: item?.product,
      variant: item?.variant,
      user: modal.user?.id,
    });
  }
  return (
    <div className="mx-auto max-w-6xl p-4 md:p-7 space-y-5 text-sm text-slate-900 dark:text-slate-100 [overflow-wrap:anywhere]">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Store locations</h1>
          <p className={muted + " mt-1"}>
            {locations.length} of {limit}{" "}
            {limit === 1 ? "location" : "locations"} in use · {current.name}{" "}
            active
          </p>
        </div>
        {locations.length < limit ? (
          <button className={btn} onClick={() => open("create")}>
            <Plus size={17} />
            Add location
          </button>
        ) : (
          <a href="/billing" className={secondary}>
            {limit === 1 ? "Upgrade for more locations" : "View plan limits"}
            <ChevronRight size={16} />
          </a>
        )}
      </header>
      <nav
        aria-label="Location tools"
        className="grid grid-cols-2 sm:flex gap-1 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800"
      >
        {tabs.map(([label, Icon], i) => (
          <button
            key={label}
            aria-pressed={tab === i}
            onClick={() => go(i, branch)}
            className={
              "flex flex-1 items-center justify-center gap-2 rounded-xl py-3 font-semibold text-xs md:text-sm " +
              (tab === i
                ? "bg-white shadow-sm text-blue-700 dark:bg-slate-950 dark:text-blue-300"
                : muted)
            }
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </nav>
      {notice && (
        <p
          role="status"
          className="flex gap-2 rounded-xl bg-emerald-100 text-emerald-900 p-3"
        >
          <CheckCircle2 size={18} />
          {pending ? "Refreshing locations…" : notice}
        </p>
      )}
      <fieldset disabled={busy} className="min-w-0 space-y-5">
        {tab === 0 && (
          <>
            <section className="rounded-2xl bg-gradient-to-r from-blue-950 via-blue-900 to-blue-700 text-white p-5 md:p-7 grid gap-5 sm:grid-cols-3">
              {[
                [
                  "Today's net sales",
                  money(Object.values(totals).reduce((a, b) => a + b, 0)),
                ],
                [
                  "Units across stores",
                  locations
                    .reduce(
                      (sum, l) =>
                        sum +
                        items.reduce(
                          (v, i) => v + (i.track_stock ? qty(l.id, i) : 0),
                          0,
                        ),
                      0,
                    )
                    .toLocaleString(),
                ],
                ["Active staff", people.length],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between items-center sm:block"
                >
                  <p className="text-blue-100">{label}</p>
                  <strong className="text-lg md:text-2xl sm:mt-1 block">
                    {value}
                  </strong>
                </div>
              ))}
            </section>
            <div className="grid lg:grid-cols-2 gap-4">
              {[...locations]
                .sort(
                  (a, b) => Number(b.id === active) - Number(a.id === active),
                )
                .map((l) => {
                  const tracked = items.filter((i) => i.track_stock),
                    empty = tracked.filter((i) => !qty(l.id, i)).length;
                  return (
                    <article
                      key={l.id}
                      className={
                        card +
                        " p-5 flex flex-col gap-4 " +
                        (active === l.id ? "ring-2 ring-blue-500" : "")
                      }
                    >
                      <div className="flex items-start gap-3">
                        <span className="bg-blue-100 text-blue-700 rounded-xl p-3">
                          <Store size={21} />
                        </span>
                        <div className="flex-1">
                          <h2 className="text-lg font-bold">{l.name}</h2>
                          <div className="flex gap-2 flex-wrap text-xs font-semibold">
                            {active === l.id && (
                              <span className="text-emerald-600 dark:text-emerald-400">
                                ● Active
                              </span>
                            )}
                            {l.is_default && (
                              <span className={muted}>Main store</span>
                            )}
                            {l.show_on_contact && (
                              <span className="inline-flex items-center gap-1">
                                <Globe size={13} />
                                Public
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          className={secondary}
                          onClick={() => open("edit", { loc: l })}
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                      </div>
                      <div className={"flex-1 space-y-1 " + muted}>
                        {[
                          [MapPin, l.address],
                          [Phone, l.phone],
                          [UserRound, l.manager_name],
                        ].map(
                          ([Icon, value], k) =>
                            value && (
                              <p key={k} className="flex gap-2 items-center">
                                <Icon size={15} className="shrink-0" />
                                {value}
                              </p>
                            ),
                        )}
                        {!l.address && !l.phone && !l.manager_name && (
                          <button
                            onClick={() => open("edit", { loc: l })}
                            className="underline"
                          >
                            Add contact details
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap justify-between gap-3 rounded-xl bg-slate-50 dark:bg-slate-800 p-3 text-xs">
                        <div>
                          Sales today
                          <strong className="block text-sm mt-1">
                            {money(totals[l.id])}
                          </strong>
                        </div>
                        <button
                          className="text-left hover:underline"
                          onClick={() => go(2, l.id)}
                        >
                          Staff
                          <strong className="block text-sm mt-1">
                            {people.filter((u) => assigned(u) === l.id).length}
                          </strong>
                        </button>
                        <button
                          className="text-left hover:underline"
                          onClick={() => go(1, l.id, "empty")}
                        >
                          Out of stock
                          <strong
                            className={
                              "block text-sm mt-1 " +
                              (empty
                                ? "text-amber-600 dark:text-amber-400"
                                : "")
                            }
                          >
                            {empty} items
                          </strong>
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          className={secondary + " flex-1"}
                          onClick={() => go(1, l.id)}
                        >
                          <Package size={16} />
                          Manage stock
                        </button>
                        {l.id !== active ? (
                          <button
                            className={btn}
                            onClick={() => open("switch", { loc: l })}
                          >
                            Switch here
                          </button>
                        ) : (
                          <a href="/reports" className={secondary}>
                            Reports
                            <ChevronRight size={15} />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
            </div>
            <p className={muted}>
              Online orders and purchase receipts use {main.name}. New locations
              start with zero stock. Transfer items from Stock & pricing.
            </p>
          </>
        )}
        {(tab === 1 || tab === 2) && (
          <div className="flex flex-wrap justify-between gap-3 items-center">
            <h2 className="font-bold text-lg">
              {tab === 1 ? "Stock & pricing" : "Staff assignments"}
            </h2>
            <label className="flex min-w-0 gap-2 items-center">
              <Store size={20} />
              <select
                aria-label="View location"
                className={field}
                value={branch}
                onChange={(e) => go(tab, e.target.value)}
              >
                {options}
              </select>
            </label>
          </div>
        )}
        {tab === 1 && (
          <section className={card + " p-4 space-y-4"}>
            <div className="flex flex-col md:flex-row gap-2">
              <label className="flex-1 relative">
                <Search size={17} className="absolute top-3 left-3" />
                <input
                  className={field + " pl-10"}
                  placeholder="Search by product or SKU"
                  value={query}
                  onChange={(e) => {
                    search(e.target.value);
                    turn(0);
                  }}
                />
              </label>
              <select
                aria-label="Filter inventory"
                className={field + " md:max-w-48"}
                value={filter}
                onChange={(e) => {
                  restrict(e.target.value);
                  turn(0);
                }}
              >
                <option value="all">All products</option>
                <option value="available">In stock</option>
                <option value="empty">Out of stock</option>
                {branch !== main.id && (
                  <option value="custom">Local price</option>
                )}
              </select>
            </div>
            <p className={muted}>
              {matches.length} results ·{" "}
              {branch === main.id
                ? "Edit shared prices in Products."
                : "Shared prices apply unless you set a local price."}
            </p>
            {!matches.length &&
              (!items.length ? (
                <a href="/products" className={secondary}>
                  Add products
                </a>
              ) : (
                <button className={secondary} onClick={() => go(1, branch)}>
                  Clear search and filters
                </button>
              ))}
            {matches.slice(index * 10, index * 10 + 10).map((i) => {
              const override = rows.get(branch + i.id)?.price;
              return (
                <div
                  key={i.id}
                  className="border-t border-slate-200 dark:border-slate-700 pt-4 flex flex-wrap gap-3 items-center"
                >
                  <div className="flex-1 min-w-36">
                    <strong>{i.name}</strong>
                    <p className={muted}>
                      {i.sku && i.sku + " · "}
                      {money(override ?? i.selling_price)}{" "}
                      {override != null ? " · Local" : ""}
                    </p>
                  </div>
                  <strong
                    className={
                      i.track_stock && !qty(branch, i) ? "text-amber-600" : ""
                    }
                  >
                    {i.track_stock ? qty(branch, i) + " units" : "Untracked"}
                  </strong>
                  <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                    {branch !== main.id && (
                      <button
                        className={secondary}
                        onClick={() => open("price", { item: i })}
                      >
                        <Tags size={15} />
                        Price
                      </button>
                    )}
                    {multiple && i.track_stock && (
                      <button
                        className={secondary}
                        onClick={() => {
                          const other =
                            locations.find(
                              (l) => l.id !== branch && qty(l.id, i) > 0,
                            )?.id ?? locations.find((l) => l.id !== branch).id;
                          const send = qty(branch, i) > 0;
                          open("transfer", {
                            item: i,
                            from: send ? branch : other,
                            to: send ? other : branch,
                            units: "1",
                          });
                        }}
                      >
                        <ArrowRightLeft size={15} />
                        Transfer
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            {last > 0 && (
              <div className="flex justify-between items-center">
                <button
                  className={secondary}
                  disabled={!index}
                  onClick={() => turn(index - 1)}
                >
                  Previous
                </button>
                {index + 1} / {last + 1}
                <button
                  className={secondary}
                  disabled={index === last}
                  onClick={() => turn(index + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </section>
        )}
        {tab === 2 && (
          <section className={card + " p-5 space-y-4"}>
            <p className={muted}>
              Showing staff assigned to {at(branch).name}. Close their register
              before moving them.
            </p>
            {!people.some((u) => assigned(u) === branch) && (
              <p>
                No staff assigned here. Select their current location to move
                them.
              </p>
            )}
            {people
              .filter((u) => assigned(u) === branch)
              .map((u) => (
                <div
                  key={u.id}
                  className="flex items-center gap-3 border-t pt-4 border-slate-200 dark:border-slate-700"
                >
                  <UserRound size={19} />
                  <div className="flex-1">
                    <strong>{u.full_name}</strong>
                    <p className={muted + " capitalize"}>{u.role}</p>
                  </div>
                  {multiple && (
                    <button
                      className={secondary}
                      onClick={() => open("assign", { user: u })}
                    >
                      Move staff
                    </button>
                  )}
                </div>
              ))}
            <a href="/staff" className={secondary}>
              <Users size={16} />
              Manage staff
            </a>
          </section>
        )}
        {tab === 3 && (
          <section className={card + " p-5 space-y-4"}>
            <h2 className="font-bold text-lg">Recent stock transfers</h2>
            {!logs.length && (
              <p className={muted}>Your last 30 transfers will appear here.</p>
            )}
            {logs.map((r) => (
              <div
                key={r.id}
                className="flex gap-3 items-start border-t pt-4 border-slate-200 dark:border-slate-700"
              >
                <ArrowRightLeft size={18} />
                <div>
                  <strong>
                    {-r.quantity} × {r.products?.name}{" "}
                    {r.product_variants?.name}
                  </strong>
                  <p>
                    {at(r.location_id)?.name} · {r.notes}
                  </p>
                  <p className={muted}>
                    {new Date(r.created_at).toLocaleString("en-GB", {
                      timeZone: "Asia/Colombo",
                    })}
                  </p>
                </div>
              </div>
            ))}
          </section>
        )}
      </fieldset>
      {modal && (
        <Dialog
          title={
            {
              create: "Add location",
              edit: "Edit location",
              switch: "Switch active location",
              price: "Local price",
              transfer: "Transfer stock",
              assign: "Move staff",
            }[type]
          }
          close={() => show(null)}
          busy={busy}
        >
          <form onSubmit={submit} className="space-y-4">
            {(type === "create" || type === "edit") && (
              <>
                {["name", "address", "phone", "manager"].map((k) => (
                  <label className="block capitalize" key={k}>
                    {k}
                    <input
                      className={field + " mt-1"}
                      name={k}
                      required={k === "name"}
                      maxLength={k === "name" ? 80 : 240}
                      defaultValue={loc?.[k] ?? loc?.[k + "_name"] ?? ""}
                    />
                  </label>
                ))}
                <label className="flex gap-2 items-start">
                  <input
                    type="checkbox"
                    className="mt-1"
                    name="publish"
                    defaultChecked={loc?.show_on_contact}
                  />
                  Show the name, address and phone on the website contact page
                </label>
              </>
            )}
            {type === "switch" && (
              <p>
                Switch from <strong>{current.name}</strong> to{" "}
                <strong>{loc.name}</strong> on all devices using your account?
                Register sessions and held sales stay at their own location. Sync offline orders first.
              </p>
            )}
            {type === "assign" && (
              <>
                <p>
                  Move <strong>{modal.user.full_name}</strong> from{" "}
                  {at(branch).name}. Ask them to reload after closing their
                  register.
                </p>
                <label className="block">
                  New location
                  <select name="location" className={field}>
                    {options.filter((o) => o.props.value !== branch)}
                  </select>
                </label>
              </>
            )}
            {item && (
              <strong className="block">
                {item.name} {item.sku}
              </strong>
            )}
            {type === "price" && (
              <>
                <p>Shared price · {money(item.selling_price)}</p>
                <label className="block">
                  {at(branch).name} price (LKR)
                  <input
                    className={field}
                    name="price"
                    type="number"
                    min="0"
                    step=".01"
                    defaultValue={price ?? ""}
                    placeholder="Shared price"
                  />
                </label>
                <p className={muted}>
                  Clear the field and save to restore the shared price.
                </p>
              </>
            )}
            {type === "transfer" && (
              <>
                <label className="block">
                  From
                  <select
                    className={field}
                    name="from"
                    value={from}
                    onChange={(e) =>
                      update({
                        from: e.target.value,
                        to: e.target.value === to ? from : to,
                      })
                    }
                  >
                    {options}
                  </select>
                </label>
                <label className="block">
                  To
                  <select
                    className={field}
                    name="to"
                    value={to}
                    onChange={(e) =>
                      update({
                        to: e.target.value,
                        from: e.target.value === from ? to : from,
                      })
                    }
                  >
                    {options}
                  </select>
                </label>
                <label className="block">
                  Units to transfer
                  <input
                    name="quantity"
                    className={field}
                    type="number"
                    min="1"
                    max={qty(from, item)}
                    required
                    value={modal.units}
                    onChange={(e) => update({ units: e.target.value })}
                  />
                </label>
                <div
                  aria-live="polite"
                  className="rounded-xl p-4 space-y-2 bg-slate-100 dark:bg-slate-800"
                >
                  {[from, to].map((id) => (
                    <div key={id} className="flex justify-between gap-2">
                      {at(id).name}
                      <strong className="flex gap-2 items-center">
                        {qty(id, item)}
                        {transferOK && (
                          <>
                            <ArrowRight size={14} />
                            {qty(id, item) + (id === from ? -n : n)}
                          </>
                        )}
                      </strong>
                    </div>
                  ))}
                  {!transferOK && (
                    <p>
                      Choose a positive whole quantity within the available
                      stock.
                    </p>
                  )}
                </div>
              </>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-100 text-red-900 p-3"
              >
                {error}
              </p>
            )}
            <button
              className={btn + " w-full"}
              disabled={busy || (type === "transfer" && !transferOK)}
            >
              {busy
                ? "Saving…"
                : {
                    create: "Save location",
                    edit: "Save changes",
                    switch: "Confirm switch",
                    price: "Save price",
                    transfer: "Confirm transfer",
                    assign: "Confirm move",
                  }[type]}
            </button>
          </form>
        </Dialog>
      )}
    </div>
  );
}
