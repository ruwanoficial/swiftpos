"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ArrowUp, ArrowDown, Trash2 } from "lucide-react";
const field =
  "block w-full mt-1 bg-transparent border border-gray-300 dark:border-white/20 rounded-lg p-2 text-sm";
const defaults = [
  { target: "products" },
  { target: "deals" },
  { target: "about" },
  { target: "contact" },
];
function Campaign({ shopId, name, value, change }) {
  const [busy, setBusy] = useState(false),
    [error, warn] = useState("");
  async function upload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (
      !["image/jpeg", "image/webp", "image/png"].includes(file.type) ||
      file.size > 2097152
    )
      return warn("Choose a JPG, PNG or WebP up to 2 MB.");
    setBusy(true);
    warn("");
    try {
      const bucket = createClient().storage.from("shop-logos");
      const key =
        shopId +
        "/atelier-" +
        name +
        "-" +
        crypto.randomUUID() +
        "." +
        file.type.split("/")[1];
      const { error } = await bucket.upload(key, file);
      if (error) throw error;
      change(name, bucket.getPublicUrl(key).data.publicUrl);
    } catch {
      warn("Upload failed. Check the shop image storage settings.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-2 min-w-0">
      {(value || !name.startsWith("offer")) && (
        <img
          className="aspect-[2/1] w-full object-cover rounded-xl"
          src={value || "/themes/atelier/" + name + ".webp"}
          alt={name + " preview"}
        />
      )}
      <label className="block">
        {
          {
            offer1: "First offer image",
            offer2: "Second offer image",
            cover: "Main campaign · 2:1",
            evening: "Second campaign · 2:1",
            linen: "Portrait · 4:5",
            story: "Story photo · 3:2",
          }[name]
        }
        <input
          disabled={busy}
          type="file"
          className={field}
          accept="image/jpeg,image/png,image/webp"
          onChange={upload}
        />
      </label>
      {busy && <p>Uploading…</p>}
      {error && <p role="alert">{error}</p>}
      {value && (
        <button
          className="underline"
          type="button"
          onClick={() => change(name, "")}
        >
          Restore original photo
        </button>
      )}
    </div>
  );
}
export default function AtelierEditor({
  shopId,
  categories,
  value = {},
  change,
}) {
  const menu = value.menu || defaults;
  const targets = {
    products: "Shop all",
    deals: "Sale",
    about: "Our story",
    contact: "Contact",
    delivery: "Delivery",
    returns: "Returns & exchanges",
    faq: "FAQs",
    wishlist: "Saved pieces",
    ...Object.fromEntries(categories.map((c) => ["category:" + c.id, c.name])),
  };
  function select(current, onChange, label, auto = false) {
    return (
      <select
        className={field + " dark:bg-slate-900"}
        value={current}
        aria-label={label}
        onChange={(e) => onChange(e.target.value)}
      >
        {auto && <option value="">Automatic</option>}
        {Object.entries(targets).map(([id, title]) => (
          <option key={id} value={id}>
            {title}
          </option>
        ))}
      </select>
    );
  }

  const reviews = value.reviews || [];
  function fields(map) {
    return Object.entries(map).map(([k, title]) => (
      <label key={k} className="block my-3">
        {title}
        <input
          type={k === "reviewLink" ? "url" : "text"}
          placeholder={k === "reviewLink" ? "https://…" : ""}
          className={field}
          value={value[k] || ""}
          onChange={(e) => change(k, e.target.value)}
        />
      </label>
    ));
  }
  function toggle(k, label) {
    return (
      <label className="block my-3">
        <input
          type="checkbox"
          checked={value[k] !== false}
          onChange={(e) => change(k, e.target.checked)}
        />{" "}
        {label}
      </label>
    );
  }
  function updateReview(i, k, v) {
    change(
      "reviews",
      reviews.map((r, j) => (j === i ? { ...r, [k]: v } : r)),
    );
  }
  function move(i, offset) {
    const next = menu.slice();
    next.splice(i + offset, 0, ...next.splice(i, 1));
    change("menu", next);
  }
  return (
    <div className="space-y-6 text-sm">
      <div className="rounded-xl border p-4 space-y-2">
        <label className="font-semibold">
          <input
            type="checkbox"
            checked={value.samples !== false}
            onChange={(e) => change("samples", e.target.checked)}
          />{" "}
          Show sample collection when inventory is empty
        </label>
        <p>
          Preview four pieces, categories and labels. Samples disappear when you
          add a product. They cannot be purchased. The sample review is only
          shown in the editor.
        </p>
      </div>
      <details open>
        <summary className="font-semibold cursor-pointer mb-4">
          Campaign photography
        </summary>
        <div className="grid sm:grid-cols-2 gap-4">
          {["cover", "evening", "linen", "story"].map((name) => (
            <Campaign
              key={name}
              {...{ name, shopId, change }}
              value={value[name]}
            />
          ))}
        </div>
      </details>
      <details open>
        <summary className="font-semibold cursor-pointer mb-4">
          Homepage & campaigns
        </summary>
        <div className="grid sm:grid-cols-2 gap-4">
          {Object.entries({
            eyebrow: ["Campaign label", "The new collection"],
            heading: ["Headline", "Ease in motion."],
            copy: [
              "Introduction",
              "Relaxed silhouettes. Natural textures. Made for the everyday.",
            ],
            button: ["Button", "Shop the collection"],
            secondLabel: ["Second campaign label", "The evening edit"],
            secondTitle: ["Second headline", "After hours."],
            secondCopy: ["Second introduction", "Fluid lines and deeper tones"],
            secondButton: ["Second button", "Explore the edit"],
            latest: ["New arrivals heading", "New arrivals"],
            picks: ["Featured heading", "The edit"],
            storyTitle: ["Story heading", "In the details."],
            storyCopy: ["Story description", "Introduce your collection"],
            footer: ["Footer description", "Your store tagline"],
            courier: ["Courier", "Our delivery service"],
          }).map(([k, [label, hint]]) => (
            <label key={k}>
              {label}
              <input
                className={field}
                value={value[k] || ""}
                placeholder={hint}
                onChange={(e) => change(k, e.target.value)}
              />
            </label>
          ))}
          <label>
            Campaign destination
            {select(
              value.target || "products",
              (v) => change("target", v),
              "Campaign destination",
            )}
          </label>
          <label>
            Text and button colour · choose a dark shade
            <input
              type="color"
              className="block h-10 w-24"
              value={value.ink || "#28261f"}
              onChange={(e) => change("ink", e.target.value)}
            />
          </label>
        </div>
        <div>
          <label className="block mb-4">
            Second campaign destination
            {select(
              value.secondTarget || "products",
              (v) => change("secondTarget", v),
              "Second campaign destination",
            )}
          </label>
          {Object.entries({
            second: "Rotate campaigns",
            lookbook: "Show collection photography",
            showStory: "Show journal",
          }).map(([k, label]) => (
            <label key={k} className="block my-3">
              <input
                type="checkbox"
                checked={value[k] !== false}
                onChange={(e) => change(k, e.target.checked)}
              />{" "}
              {label}
            </label>
          ))}
        </div>
      </details>
      <details>
        <summary className="font-semibold cursor-pointer">
          Collection links
        </summary>
        <p className="my-3">
          Choose where each photo leads. Automatic links match a category name
          or open all products.
        </p>
        <label>
          Section heading
          <input
            className={field}
            value={value.lookHeading || ""}
            onChange={(e) => change("lookHeading", e.target.value)}
            placeholder="Shop the edit"
          />
        </label>
        {Object.entries({
          evening: "Dresses",
          linen: "Linen",
          story: "Accessories",
        }).map(([k, title], i) => (
          <div className="mt-4" key={k}>
            <label>
              Collection {i + 1}
              <input
                className={field}
                placeholder={title}
                value={value[k + "Title"] || ""}
                onChange={(e) => change(k + "Title", e.target.value)}
              />
            </label>
            {select(
              value[k + "Link"] || "",
              (v) => change(k + "Link", v),
              "Collection " + (i + 1) + " destination",
              true,
            )}
          </div>
        ))}
      </details>

      <details>
        <summary className="font-semibold cursor-pointer">
          Promotions & sale pieces
        </summary>
        {toggle("promos", "Show promotions")}
        {toggle("autoSale", "Include discounted pieces in stock")}
        {fields({ offersHeading: "Section heading" })}
        <p>
          Give an offer a title to publish it. Clear the title to hide it.
          Banners describe offers only. Set sale prices in Products.
        </p>
        {["offer1", "offer2"].map((k, i) => (
          <fieldset className="my-5" key={k}>
            <legend>Offer {i + 1}</legend>
            {fields({
              [k + "Title"]: "Headline",
              [k + "Label"]: "Eyebrow label",
              [k + "Text"]: "Details & terms",
              [k + "Button"]: "Button text",
            })}
            {select(
              value[k + "Link"] || "products",
              (v) => change(k + "Link", v),
              "Offer " + (i + 1) + " destination",
            )}
            <Campaign {...{ shopId, change }} name={k} value={value[k]} />
          </fieldset>
        ))}
      </details>
      <details>
        <summary className="font-semibold cursor-pointer">
          Testimonials & reviews
        </summary>
        {toggle("testimonials", "Show customer feedback")}
        {fields({
          reviewHeading: "Section heading",
          reviewLink: "Review link (HTTPS)",
          reviewButton: "Review button",
          reviewPrompt: "Invitation before the first review",
        })}
        <p>
          Only publish feedback with permission. A name and quote are required
          for each visible review.
        </p>
        {reviews.map((r, i) => (
          <fieldset key={i} className="my-4">
            <legend>Review {i + 1}</legend>
            {Object.entries({
              name: "Display name",
              piece: "Piece purchased (optional)",
              quote: "Customer quote",
            }).map(([k, title]) => (
              <label key={k} className="block my-2">
                {title}
                <textarea
                  rows={k === "quote" ? 3 : 1}
                  className={field}
                  value={r[k] || ""}
                  onChange={(e) => updateReview(i, k, e.target.value)}
                />
              </label>
            ))}
            <select
              aria-label="Star rating"
              className={field + " dark:bg-slate-900"}
              value={r.rating || ""}
              onChange={(e) => updateReview(i, "rating", e.target.value)}
            >
              <option value="">No rating</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} / 5
                </option>
              ))}
            </select>
            <button
              className="underline my-2"
              type="button"
              onClick={() =>
                change(
                  "reviews",
                  reviews.filter((_, j) => j !== i),
                )
              }
            >
              Remove review
            </button>
          </fieldset>
        ))}
        <button
          className="underline my-2"
          type="button"
          onClick={() => change("reviews", [...reviews, {}])}
        >
          Add review
        </button>
      </details>
      <details>
        <summary className="font-semibold cursor-pointer">
          Personal styling & designer labels
        </summary>
        {toggle("styling", "Show styling and shopping advice")}
        {fields({
          styleLabel: "Section label",
          styleTitle: "Headline",
          styleCopy: "Styling introduction",
          styleButton: "Enquiry button",
          styleMessage: "WhatsApp opening message",
          groupCopy: "Group & occasion wear",
          exchangeCopy: "Exchange summary",
        })}
        {toggle("brandStrip", "Show brands linked to visible products")}
        {fields({ brandsTitle: "Brand heading" })}
      </details>
      <div>
        <h3 className="font-semibold">Main menu</h3>
        <p>
          Category links use visible POS categories. Empty labels use the page
          name.
        </p>
        {menu.map((item, i) => {
          const patch = (changes) =>
            change(
              "menu",
              menu.map((m, j) => (i === j ? { ...m, ...changes } : m)),
            );
          return (
            <div key={i} className="flex gap-2 items-center flex-wrap my-2">
              <div className="min-w-32 flex-1">
                {select(
                  item.target,
                  (target) => patch({ target }),
                  "Destination " + (i + 1),
                )}
              </div>
              <input
                aria-label={"Label " + (i + 1)}
                className={field + " flex-1 min-w-28"}
                value={item.label || ""}
                placeholder={targets[item.target]}
                onChange={(e) => patch({ label: e.target.value })}
              />
              <button
                type="button"
                aria-label="Move up"
                disabled={!i}
                onClick={() => move(i, -1)}
              >
                <ArrowUp size={17} />
              </button>
              <button
                type="button"
                aria-label="Move down"
                disabled={i === menu.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown size={17} />
              </button>
              <button
                type="button"
                aria-label="Remove link"
                onClick={() =>
                  change(
                    "menu",
                    menu.filter((_, j) => j !== i),
                  )
                }
              >
                <Trash2 size={17} />
              </button>
            </div>
          );
        })}
        <button
          type="button"
          className="underline"
          onClick={() => change("menu", [...menu, { target: "products" }])}
        >
          Add menu link
        </button>
      </div>

      <details>
        <summary className="font-semibold cursor-pointer">
          Body measurement chart
        </summary>
        <p className="my-3">
          Enter your own size chart in centimetres. Leave unused measurements
          empty. This guide appears across the collection.
        </p>
        {(value.chart || []).map((row, i) => (
          <fieldset className="grid grid-cols-2 gap-2 my-4" key={i}>
            {["size", "Chest", "Waist", "Hips"].map((k) => (
              <label key={k}>
                {k === "size" ? "Size label" : k + " (cm)"}
                <input
                  className={field}
                  type={k === "size" ? "text" : "number"}
                  min="0"
                  step="any"
                  value={row[k] || ""}
                  onChange={(e) =>
                    change(
                      "chart",
                      value.chart.map((r, j) =>
                        i === j ? { ...r, [k]: e.target.value } : r,
                      ),
                    )
                  }
                />
              </label>
            ))}
            <button
              type="button"
              className="underline"
              onClick={() =>
                change(
                  "chart",
                  value.chart.filter((_, j) => i !== j),
                )
              }
            >
              Remove size
            </button>
          </fieldset>
        ))}
        <button
          type="button"
          className="underline"
          onClick={() => change("chart", [...(value.chart || []), {}])}
        >
          Add size
        </button>
      </details>
      <details>
        <summary className="cursor-pointer font-semibold">
          Size guide, delivery and policies
        </summary>
        {Object.entries({
          care: "Fabric and care advice",
          fit: "Size and fit on product pages",
          deliveryText: "Delivery information",
          returnsText: "Returns & exchanges",
          faqText:
            "FAQs · question first, answer on the next line, blank line between questions",
          termsText: "Terms",
          privacyText: "Privacy",
        }).map(([key, label]) => (
          <label className="block mt-4" key={key}>
            {label}
            <textarea
              rows={4}
              className={field}
              value={value[key] || ""}
              placeholder="Leave blank for default wording"
              onChange={(e) => change(key, e.target.value)}
            />
          </label>
        ))}
      </details>
    </div>
  );
}
