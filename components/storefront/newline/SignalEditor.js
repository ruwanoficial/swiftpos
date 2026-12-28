"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { defaults as torqueDefaults } from "./torque.mjs";
import { defaults as somaDefaults } from "./soma.mjs";
import { defaults as signalDefaults, pages } from "./signal.mjs";

export default function SignalEditor({
  torque = false,
  soma = false,
  value: f = {},
  categories,
  change: set,
  shopId,
}) {
  const defaults = torque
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
                (torque ? "/torque-" : soma ? "/soma-" : "/signal-") +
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
      {torque ? (
        <>
          <p>
            Use the SKU as the part number. Add one line per vehicle in the
            product description using this format
          </p>
          <code>Fits: Toyota | Corolla | 2014-2018</code>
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
        {torque ? (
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
              soma || torque ? "Spotlight photo" : "Product photo on white",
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
