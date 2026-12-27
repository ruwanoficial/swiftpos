"use client";
import { campaigns, kitchen, spotlight } from "./marketCampaigns";
import { useEffect, useState } from "react";
import { loadPreview } from "./previewAction";
import { createClient } from "@/lib/supabase/client";
export default function FreshEditor({
  value: f = {},
  change: set,
  categories,
  shopId,
}) {
  const [products, load] = useState([]),
    [q, search] = useState(""),
    [status, warn] = useState("");
  useEffect(() => {
    loadPreview(true)
      .then((d) => load(d?.products || []))
      .catch(() => warn("Could not load products"));
  }, []);
  const style = "block w-full my-2 rounded-lg p-2 border bg-transparent";
  function fields(labels, defaults = {}) {
    return Object.entries(labels).map(([k, label]) => (
      <label className="block my-4" key={k}>
        {label}
        <textarea
          className={style}
          rows={2}
          placeholder={defaults[k]}
          value={f[k] || ""}
          onChange={(e) => set(k, e.target.value)}
        />
      </label>
    ));
  }
  function toggle(k, label) {
    return (
      <label className="block my-3">
        <input
          type="checkbox"
          checked={!!f[k]}
          onChange={(e) => set(k, e.target.checked)}
        />{" "}
        {label}
      </label>
    );
  }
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
                "/market-" +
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
  return (
    <div className="space-y-5 text-sm [&_summary]:font-semibold [&_summary]:cursor-pointer">
      <p role="status">{status}</p>
      <details>
        <summary>Campaigns & departments</summary>
        {fields({
          produceTitle: "Fresh department heading",
          headline: "Main headline",
          intro: "Introduction",
          second: "Second slide headline",
          caption: "Second slide description",
          specials: "Special offers title",
          featured: "Featured products title",
          latest: "New arrivals title",
        })}
        <label>
          Fresh department
          <select
            className={style}
            value={f.freshCategory || ""}
            onChange={(e) => set("freshCategory", e.target.value)}
          >
            <option value="">Hidden</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        {upload("hero", "Main banner · 2:1")}
        {upload("other", "Second banner · 2:1")}
        {upload("flyer", "Weekly leaflet")}
        {fields({
          until: "Leaflet end date · YYYY-MM-DD",
          facilities: "Store facilities",
          footer: "Footer description",
        })}
        {toggle("hideStock", "Hide availability")}
        {toggle("hideSold", "Hide unavailable products")}
      </details>
      <details>
        <summary>Promotional banners</summary>
        <p className="my-3">
          Replace the starter campaigns below. Prices come from Products. Banner
          text does not change prices.
        </p>
        {campaigns.map(({ key, label, title, copy, button, target }, i) => (
          <fieldset className="my-5" key={key}>
            <legend>Promotion {i + 1}</legend>
            {toggle(key + "Hidden", "Hide this promotion")}
            <img
              className="w-full rounded-xl"
              src={f[key + "Photo"] || "/themes/freshmart/" + key + ".webp"}
              alt={"Promotion " + (i + 1)}
            />
            {upload(key + "Photo", "Replace image · 2:1")}
            {fields(
              {
                [key + "Label"]: "Short label",
                [key + "Title"]: "Headline",
                [key + "Copy"]: "Description",
                [key + "Button"]: "Button text",
              },
              {
                [key + "Label"]: label,
                [key + "Title"]: title,
                [key + "Copy"]: copy,
                [key + "Button"]: button,
              },
            )}
            <label>
              Destination
              <select
                className={style}
                value={f[key + "Target"] || target}
                onChange={(e) => set(key + "Target", e.target.value)}
              >
                <option value="products">All groceries</option>
                <option value="wishlist">Shopping list</option>
                <option value="deals">Offers</option>
                <option value="brands">Brands</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Last day to display (optional)
              <input
                className={style}
                type="date"
                value={f[key + "Until"] || ""}
                onChange={(e) => set(key + "Until", e.target.value)}
              />
            </label>
          </fieldset>
        ))}
        {toggle("hideSpotlight", "Hide shopping list banner")}
        {fields(
          {
            listTitle: "List banner headline",
            listCopy: "List banner description",
          },
          { listTitle: spotlight.title, listCopy: spotlight.copy },
        )}
      </details>
      <details>
        <summary>Recipe & shopping inspiration</summary>
        {toggle("hideRecipe", "Hide recipe")}
        <p>
          The starter salad appears when no recipe is set. Enter a title for
          your own recipe.
        </p>
        {fields(
          {
            recipe: "Recipe title",
            method: "Preparation and cooking instructions",
          },
          kitchen,
        )}
        {upload("dish", "Recipe photo")}
        <p>
          Select ingredients. Customers can adjust quantities in their list.
        </p>
        <div className="max-h-64 overflow-auto">
          {products.map((p) => (
            <label className="block p-2" key={p.id}>
              <input
                type="checkbox"
                checked={!!f.ingredients?.[p.id]}
                onChange={(e) =>
                  set("ingredients", {
                    ...f.ingredients,
                    [p.id]: e.target.checked,
                  })
                }
              />{" "}
              {p.name}
            </label>
          ))}
        </div>
      </details>
      <details>
        <summary>Customer reviews & information pages</summary>
        {fields({
          reviews: "Reviews with permission · one per line, Name | Quote",
          reviewLink: "Review link (https://)",
          faq: "FAQs · one per line, Question | Answer",
          returns: "In-store return policy",
          privacy: "Privacy policy",
          terms: "Terms of use",
        })}
      </details>
      <details>
        <summary>Click & Collect</summary>
        {toggle(
          "pickup",
          "Enable pickup with customer sign-in and payment at the counter",
        )}
        <p>
          Apply phase 21 first. Finish active requests before disabling pickup
          or switching themes. Prices must be visible. Requests require staff
          approval.
        </p>
        {Object.entries({
          minimum: ["Minimum packed subtotal", 0],
          capacity: ["Requests per slot", 5],
          lead: ["Preparation minutes", 60],
          expiry: ["Hold hours after pickup time", 24],
        }).map(([k, [label, n]]) => (
          <label key={k}>
            {label}
            <input
              type="number"
              min={["lead", "minimum"].includes(k) ? 0 : 1}
              max={999999}
              className={style}
              value={f[k] ?? n}
              onChange={(e) => set(k, Number(e.target.value))}
            />
          </label>
        ))}
        <p>
          Pickup times in Sri Lanka, separated by commas. Clear a day to close
          it.
        </p>
        {[
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ].map((d, i) => (
          <label key={d}>
            {d}
            <input
              className={style}
              value={f.hours?.[i] ?? (i ? "10:00, 14:00, 17:00" : "")}
              onChange={(e) =>
                set("hours", { ...f.hours, [i]: e.target.value })
              }
            />
          </label>
        ))}
        {fields({
          closed: "Holiday closures · YYYY-MM-DD, separated by commas",
        })}
      </details>
      <details>
        <summary>Packing eligibility</summary>
        <p>
          Only enable packaged goods. Keep loose produce and weighted items
          unchecked. A product override takes priority.
        </p>
        {categories.map((c) => (
          <label className="block my-2" key={c.id}>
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
        <input
          className={style}
          placeholder="Search product overrides"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <div className="max-h-72 overflow-auto">
          {products
            .filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
            .slice(0, 100)
            .map((p) => (
              <label key={p.id}>
                {p.name}
                <select
                  className={style}
                  value={String(f.overrides?.[p.id] ?? "")}
                  onChange={(e) => {
                    const v = { ...f.overrides };
                    if (e.target.value === "") delete v[p.id];
                    else v[p.id] = e.target.value === "true";
                    set("overrides", v);
                  }}
                >
                  <option value="">Use department</option>
                  <option value="true">Pack for pickup</option>
                  <option value="false">Choose in store</option>
                </select>
              </label>
            ))}
        </div>
      </details>
    </div>
  );
}
