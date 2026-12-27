"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { defaults, art, pages } from "./carepoint.mjs";

export default function CareEditor({
  value: f = {},
  categories,
  change: set,
  shopId,
}) {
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
                "/carepoint-" +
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
          value={f[k] || "products"}
          onChange={(e) => set(k, e.target.value)}
        >
          {["products", "brands", "deals", "wishlist", "contact", "faq"].map(
            (v) => (
              <option key={v} value={v}>
                {pages[v]}
              </option>
            ),
          )}
          {categories
            .filter((c) => f.departments?.[c.id])
            .map((c) => (
              <option value={c.id} key={c.id}>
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
      <details open>
        <summary>Public departments</summary>
        <p className="my-3">
          Choose the retail categories to display. Only active,
          storefront-visible products in these departments appear. Keep
          prescription medicines and private items off the public catalogue.
        </p>
        {!categories.length && <p>Create categories in the POS first.</p>}
        <div className="max-h-56 overflow-auto">
          {categories.map((c) => (
            <label className="block py-2" key={c.id}>
              <input
                type="checkbox"
                checked={!!f.departments?.[c.id]}
                onChange={(e) =>
                  set("departments", {
                    ...f.departments,
                    [c.id]: e.target.checked,
                  })
                }
              />{" "}
              {c.name}
            </label>
          ))}
        </div>
        {flag("samples", "Show sample shelves while inventory is empty", true)}
        {flag("stock", "Show availability", true)}
        {flag("hideSold", "Hide unavailable products")}
        {flag("offers", "Show retail offers", true)}
      </details>
      <details>
        <summary>Header & main campaigns</summary>
        {field("notice", "Announcement · overrides the shared announcement")}
        {field("navigation", "Menu order · use page names separated by commas")}
        <p>
          Choose from products, deals, brands, about, contact, faq, returns and
          wishlist.
        </p>
        <label>
          Accent colour
          <input
            className={style}
            type="color"
            value={f.accent || "#006e68"}
            onChange={(e) => set("accent", e.target.value)}
          />
        </label>
        {field("headline", "Main headline")}
        {field("intro", "Introduction", 3)}
        {upload("cover", "Main campaign · landscape")}
        {flag("second", "Enable second slide", true)}
        {field("secondTitle", "Second headline")}
        {field("secondCopy", "Second introduction", 3)}
        {upload("secondImage", "Second photo")}
      </details>
      <details>
        <summary>Promotional banners</summary>
        {[1, 2].map((n) => {
          const k = "promo" + n;
          return (
            <fieldset key={n} className="my-4">
              {flag(k + "Visible", "Show promotion " + n, true)}
              <img
                alt={"Promotion " + n}
                className="w-24 rounded-xl"
                src={
                  f[k + "Image"] ||
                  art + (n === 1 ? "routine" : "travel") + ".webp"
                }
              />
              {upload(k + "Image", "Replace photo")}
              {field(k + "Title", "Headline")}
              {field(k + "Text", "Copy", 2)}
              {field(k + "Button", "Button label")}
              {destination(k + "Link")}
              <label>
                Last day to display (optional)
                <input
                  type="date"
                  className={style}
                  value={f[k + "Until"] || ""}
                  onChange={(e) => set(k + "Until", e.target.value)}
                />
              </label>
            </fieldset>
          );
        })}
      </details>
      <details>
        <summary>Homepage & pharmacist enquiries</summary>
        {field("featured", "Featured heading")}
        {field("latest", "New arrivals heading")}
        {field("offerHeading", "Offers heading")}
        {flag("showCare", "Show pharmacist callout", true)}
        {field("careTitle", "Callout title")}
        {field("careCopy", "Callout text", 3)}
        {flag("showServices", "Show services", true)}
        {field("services", "Services · one per line, Title | Description", 6)}
        {flag("showBrands", "Show brand strip", true)}
        {flag("showReviews", "Show customer feedback", true)}
        {field(
          "reviews",
          "Reviews with permission · one per line, Name | Quote",
          4,
        )}
        {field("reviewLink", "Review page (HTTPS)")}
        {field("footer", "Footer description", 3)}
      </details>
      <details>
        <summary>About, FAQs & policies</summary>
        {field("about", "About the pharmacy", 5)}
        {upload("aboutPhoto", "Pharmacy photo")}
        {field("faq", "FAQs · one per line, Question | Answer", 6)}
        {["returns", "privacy", "terms"].map((k) => field(k, pages[k], 5))}
      </details>
    </div>
  );
}
