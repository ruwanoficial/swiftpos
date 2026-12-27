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
      <img
        className="aspect-[2/1] w-full object-cover rounded-xl"
        src={value || "/themes/atelier/" + name + ".webp"}
        alt={name + " preview"}
      />
      <label className="block">
        {name === "cover" ? "Campaign cover · 2:1" : "Story photo · 3:2"}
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
  function select(current, onChange, label) {
    return (
      <select
        className={field + " dark:bg-slate-900"}
        value={current}
        aria-label={label}
        onChange={(e) => onChange(e.target.value)}
      >
        {Object.entries(targets).map(([id, title]) => (
          <option key={id} value={id}>
            {title}
          </option>
        ))}
      </select>
    );
  }
  function move(i, offset) {
    const next = menu.slice();
    next.splice(i + offset, 0, ...next.splice(i, 1));
    change("menu", next);
  }
  return (
    <div className="space-y-6 text-sm">
      <div className="grid sm:grid-cols-2 gap-4">
        {["cover", "story"].map((name) => (
          <Campaign
            key={name}
            {...{ name, shopId, change }}
            value={value[name]}
          />
        ))}
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {Object.entries({
          eyebrow: ["Campaign label", "The new collection"],
          heading: ["Headline", "Ease in motion."],
          copy: [
            "Introduction",
            "Relaxed silhouettes. Natural textures. Made for the everyday.",
          ],
          button: ["Button", "Shop the collection"],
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
        <summary className="cursor-pointer font-semibold">
          Size guide, delivery and policies
        </summary>
        {Object.entries({
          fit: "Size and fit on product pages",
          deliveryText: "Delivery information",
          returnsText: "Returns & exchanges",
          faqText: "FAQs",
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
