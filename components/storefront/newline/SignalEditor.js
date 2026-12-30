"use client";
import {defaults as havenDefaults} from "./haven.mjs"
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  vehicleTypes,
  typeKey,
  defaults as torqueDefaults,
} from "./torque.mjs";
import { defaults as somaDefaults } from "./soma.mjs";
import { defaults as signalDefaults, pages } from "./signal.mjs";

function VehicleSettings({ f, set, style }) {
  const [value, change] = useState("");
  const types = f.vehicleTypes ?? vehicleTypes;
  const name = value.trim(),
    key = typeKey(name);
  const invalid =
    !key ||
    /[|\r\n]/.test(name) ||
    ["off", "unclassified"].includes(key) ||
    types.some((t) => typeKey(t.name) === key);
  const enabled = types.filter((t) => t.enabled);
  return (
    <details open>
      <summary>Vehicle categories</summary>
      <p className="my-2">
        Only enabled categories with matching parts appear. A single category is
        selected automatically.
      </p>
      <div className="grid grid-cols-2 gap-2">
        {types.map((t, i) => (
          <div key={t.name} className="flex items-center gap-1">
            <label className="break-all">
              <input
                type="checkbox"
                checked={t.enabled}
                onChange={(e) =>
                  set(
                    "vehicleTypes",
                    types.map((x, j) =>
                      i === j ? { ...x, enabled: e.target.checked } : x,
                    ),
                  )
                }
              />{" "}
              {t.name}
            </label>
            {t.custom && (
              <button
                type="button"
                className="text-xs underline"
                aria-label={"Remove " + t.name}
                onClick={() =>
                  set(
                    "vehicleTypes",
                    types.filter((x) => x !== t),
                  )
                }
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>
      <label className="block mt-4">
        New vehicle category
        <input
          className={style}
          placeholder="e.g. Forklift"
          maxLength={40}
          value={value}
          onChange={(e) => change(e.target.value)}
        />
      </label>
      <button
        className="rounded-lg bg-slate-800 text-white px-3 py-2 disabled:opacity-40"
        type="button"
        disabled={invalid}
        onClick={() => {
          set("vehicleTypes", [
            ...types,
            { name, custom: true, enabled: true },
          ]);
          change("");
        }}
      >
        Add category
      </button>
      {name && invalid && <p>Enter a unique name without a vertical bar.</p>}
      <label className="block mt-3">
        Older entries without a category
        <select
          className={style}
          value={f.legacyType || ""}
          onChange={(e) => set("legacyType", e.target.value)}
        >
          <option value="">Show as Unclassified</option>
          <option value="off">Hide from finder</option>
          {types.map((t) => (
            <option key={t.name} value={t.name}>
              {t.name}
              {t.enabled ? "" : " (disabled)"}
            </option>
          ))}
          {f.legacyType &&
            f.legacyType !== "off" &&
            !types.some((t) => t.name === f.legacyType) && (
              <option value={f.legacyType}>Removed category (hidden)</option>
            )}
        </select>
      </label>
      {!enabled.length && <p>The finder will use part-number search only.</p>}
      <p>
        These settings only filter the vehicle finder. Products stay visible in
        the catalogue.
      </p>
    </details>
  );
}
export default function SignalEditor({
  haven = false,
  torque = false,
  soma = false,
  value: f = {},
  categories,
  change: set,
  shopId,
}) {
  const defaults = haven?havenDefaults:torque
    ? torqueDefaults
    : soma
      ? somaDefaults
      : signalDefaults;
  const [status, warn] = useState("");
  const style =
    "block w-full my-2 rounded-lg border bg-transparent p-2 dark:bg-slate-900";
  function upload(k, label) {
    return (
      <label className="block my-3">
        {label}
        <input
          className={style}
          type="file"
          accept="image/webp,image/jpeg,image/png"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (
              file.size > 2097152 ||
              !["image/jpeg", "image/png", "image/webp"].includes(file.type)
            )
              return warn("Select a JPG, PNG or WebP up to 2 MB.");
            warn("Uploading…");
            const bucket = createClient().storage.from("shop-logos"),
              key =
                shopId +
                (haven ? "/haven-" : torque ? "/torque-" : soma ? "/soma-" : "/signal-") +
                crypto.randomUUID() +
                "." +
                file.type.split("/")[1];
            const { error } = await bucket.upload(key, file);
            if (error) return warn("Upload failed");
            set(k, bucket.getPublicUrl(key).data.publicUrl);
            warn("");
          }}
        />
        {f[k] && (
          <button type="button" onClick={() => set(k, "")}>
            Remove image
          </button>
        )}
      </label>
    );
  }
  function field(k, title, rows = 1) {
    return (
      <label className="block my-3" key={k}>
        {title}
        <textarea
          rows={rows}
          className={style}
          placeholder={defaults[k] || ""}
          value={f[k] || ""}
          onChange={(e) => set(k, e.target.value)}
        />
      </label>
    );
  }
  function flag(k, label, on = false) {
    return (
      <label className="block my-3" key={k}>
        <input
          type="checkbox"
          checked={f[k] ?? on}
          onChange={(e) => set(k, e.target.checked)}
        />{" "}
        {label}
      </label>
    );
  }
  function destination(k) {
    return (
      <label>
        Button destination
        <select
          className={style}
          value={f[k] || ""}
          onChange={(e) => set(k, e.target.value)}
        >
          <option value="">Automatic</option>
          {Object.keys(pages)
            .filter((p) => !["cart", "account"].includes(p))
            .map((v) => (
              <option key={v} value={v}>
                {pages[v]}
              </option>
            ))}
          {categories.map((c) => (
            <option value={"category:" + c.id} key={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <div className="space-y-5 text-sm [&_summary]:font-semibold [&_summary]:cursor-pointer">
      <p role="status">{status}</p>

      {flag(
        "samples",
        "Show sample products until the first inventory item is added",
        true,
      )}
      {haven?<>{field("note","Product information",2)}<label>Brand colour<input type="color" value={f.ink||"#142b4f"} onChange={e=>set("ink",e.target.value)}/></label>{flag("heroVisible","Show homepage banner",true)}{flag("autoPhotos","Use inventory photos for empty banner slots",true)}</>:torque ? (
        <>
          <p>
            Use the SKU as the part number. Add one line per vehicle in the
            product description using this format
          </p>
          <code>Fits: Car | Toyota | Corolla | 2014-2018</code>
          <VehicleSettings {...{ f, set, style }} />
          <p>
            Use a single year or an inclusive range. Only list verified
            applications. Add engine and trim restrictions in the description.
          </p>
          {field("note", "Product fitment reminder", 2)}
        </>
      ) : soma ? (
        <>
          <p>
            Add shades, scents and pack sizes as product variants. Use product
            descriptions for ingredients and label details.
          </p>
          {field("note", "Product information note", 3)}
        </>
      ) : (
        <>
          {flag("compare", "Enable comparison", true)}
          <p>
            For comparison rows, add one specification per line in product
            descriptions, for example Display: 6.5 inches. Add colours and
            storage as variants.
          </p>
        </>
      )}
      {flag("slider", "Second slide and automatic rotation", true)}
      {["", "2"].map((k) => (
        <details key={k} open={!k}>
          <summary>Slide {k || 1}</summary>
          {field("tag" + k, "Label")}
          {field("title" + k, "Headline")}
          {field("intro" + k, "Introduction", 2)}
          {field("cta" + k, "Button")}
          {destination("target" + k)}
          {upload("image" + k, "Banner image")}
        </details>
      ))}
      <details>
        <summary>Navigation</summary>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i}>
            {field("label" + i, "Link " + (i + 1))}
            {destination("nav" + i)}
          </div>
        ))}
        <p>
          Choose destinations to replace the default menu. Automatic leaves a
          slot unused.
        </p>
      </details>
      <details>
        <summary>Product sections and promotions</summary>
        {field("featured", "Featured heading")}
        {haven?<>{field("collections","Categories heading")}{field("visit","Store visit heading")}{field("voices","Review heading")}{flag("brands","Show brands from inventory",true)}{field("brandTitle","Brands heading")}{flag("budget","Show budget filter",true)}{field("budgetHeading","Budget filter label")}</>:torque ? (
          <>
            {flag("finder", "Show vehicle finder", true)}
            {field("finderTitle", "Finder heading")}
            {field("collections", "Category heading")}
          </>
        ) : soma ? (
          <>
            {flag("ritual", "Show routine finder", true)}
            {field("routine", "Routine heading")}
            {field(
              "rituals",
              "One routine per line (Title | Category, Category). Use at least two matching routines or the finder will show collections.",
              5,
            )}
            {field("collections", "Categories heading")}
          </>
        ) : (
          <>
            {flag("budget", "Show budget finder for priced inventory", true)}
            {field("budgetHeading", "Budget finder heading")}
          </>
        )}
        {field("latest", "New arrivals heading")}
        {flag("promos", "Show spotlights", true)}
        {["", "2"].map((k) => (
          <div key={k}>
            {field("promo" + k, "Spotlight " + (k || 1))}
            {destination("link" + k)}
            {upload(
              "banner" + k,
              haven || soma || torque ? "Spotlight photo" : "Product photo on white",
            )}
          </div>
        ))}
      </details>
      <details>
        <summary>Advice and customer stories</summary>
        {flag("support", "Show buying advice", true)}
        {field("help", "Heading")}
        {field("body", "Message", 3)}
        {field("reviews", "Published reviews, one per line (Name | Quote)", 5)}
        {field("footer", "Footer description", 2)}
      </details>
      <details>
        <summary>Shop information</summary>
        {field("courier", "Courier")}
        {["delivery", "returns", "faq", "privacy", "terms"].map((k) =>
          field(
            k + "Text",
            pages[k] + " (separate paragraphs with blank lines)",
            5,
          ),
        )}
      </details>
    </div>
  );
}
