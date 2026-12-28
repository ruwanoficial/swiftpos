"use client";
import { useState } from "react";
import { Tags, ChevronDown } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { categoryOptions, starterSlug } from "@/lib/storeCategories.mjs";

async function readRows(db, shopId) {
  const { data, error } = await db
    .from("categories")
    .select(
      "id,name,slug,is_active,show_on_storefront,description,image_url,sort_order,products(count)",
    )
    .eq("shop_id", shopId)
    .order("sort_order");
  if (error) throw Error("Could not check your categories. Please try again.");
  return data;
}

export async function createStarters(db, shopId, id, plan) {
  const rows = await readRows(db, shopId);
  const { missing, unused } = categoryOptions(rows, id);
  const additions = plan.add.filter((name) => missing.includes(name));
  const hidden = plan.hide.filter((key) => unused.some((c) => c.id === key));
  const order = Math.max(-1, ...rows.map((r) => r.sort_order ?? 0)) + 1;
  if (additions.length) {
    const { data, error } = await db
      .from("categories")
      .insert(
        additions.map((name, index) => ({
          name,
          shop_id: shopId,
          slug: starterSlug(name),
          sort_order: order + index,
          is_active: true,
          show_on_storefront: true,
        })),
      )
      .select("id,name,slug,is_active,show_on_storefront");
    if (error)
      throw Error(
        "Could not add the selected categories. Check your category permissions and refresh before retrying.",
      );
    rows.push(...data);
  }
  return { hidden, rows, created: additions.length };
}

export default function CategorySetup({
  shopId,
  id,
  name,
  plan,
  setPlan,
  hidden = [],
  disabled,
}) {
  const [open, toggle] = useState(false);
  const [options, setOptions] = useState(null);
  const [error, setError] = useState("");
  async function review() {
    toggle(!open);
    if (open) return;
    setOptions(null);
    setError("");
    try {
      setOptions(categoryOptions(await readRows(createClient(), shopId), id));
    } catch (e) {
      setError(e.message);
    }
  }
  const add = plan?.add || [],
    hide = plan?.hide ?? hidden;
  function change(k, value, checked) {
    const list = k === "add" ? add : hide;
    setPlan({
      add,
      hide,
      [k]: checked ? [...list, value] : list.filter((v) => v !== value),
    });
  }
  return (
    <fieldset
      disabled={disabled}
      className="min-w-0 rounded-xl border border-indigo-400/30 bg-indigo-400/5 p-4 mb-4 text-sm"
    >
      <button
        type="button"
        className="flex items-center text-left w-full gap-2 font-semibold"
        onClick={review}
        aria-expanded={open}
      >
        <Tags size={17} />
        {name} categories
        <ChevronDown
          className={"ml-auto " + (open ? "rotate-180" : "")}
          size={16}
        />
      </button>
      <p className="mt-2 opacity-80">
        {plan
          ? add.length +
            " to add to POS · " +
            hide.length +
            " empty starters hidden on this theme. Publish to apply."
          : "Themes share your POS catalogue. Review suggestions to add categories or hide empty starters on this theme."}
      </p>
      {open &&
        (error ? (
          <p role="alert">{error}</p>
        ) : !options ? (
          <p>Checking inventory…</p>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="rounded-lg bg-indigo-600 px-3 py-2 text-white font-semibold"
                onClick={() =>
                  setPlan({
                    add: options.missing,
                    hide: options.unused.map((c) => c.id),
                  })
                }
              >
                Select recommended
              </button>
              <button
                type="button"
                className="rounded-lg border px-3 py-2"
                onClick={() => setPlan(null)}
              >
                Keep current setup
              </button>
            </div>
            {options.missing.length > 0 && (
              <div>
                <strong>Add to POS</strong>
                <p className="text-xs my-1">
                  Publishing asks before creating categories shared across themes.
                </p>
                <div className="grid gap-2 mt-2 sm:grid-cols-2">
                  {options.missing.map((n) => (
                    <label key={n} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={add.includes(n)}
                        onChange={(e) => change("add", n, e.target.checked)}
                      />
                      {n}
                    </label>
                  ))}
                </div>
              </div>
            )}
            {options.matches.length > 0 && (
              <p>
                <strong>Already in POS · </strong>
                {options.matches
                  .map(
                    (c) =>
                      c.name +
                      (!c.is_active
                        ? " (inactive)"
                        : !c.show_on_storefront
                          ? " (hidden)"
                          : ""),
                  )
                  .join(", ")}
              </p>
            )}
            {options.unused.length > 0 && (
              <div>
                <strong>Hide empty starters on this theme</strong>
                <p className="text-xs my-1">
                  Uncheck to show again. Adding a public product also brings the
                  category back.
                </p>
                <div className="grid gap-2 mt-2 sm:grid-cols-2">
                  {options.unused.map((c) => (
                    <label key={c.id} className="flex gap-2 items-center">
                      <input
                        type="checkbox"
                        checked={hide.includes(c.id)}
                        onChange={(e) => change("hide", c.id, e.target.checked)}
                      />
                      {c.name}
                    </label>
                  ))}
                </div>
              </div>
            )}
            {id === "carepoint" && (
              <p>
                After saving, approve each suitable category under Public
                departments.
              </p>
            )}
            <p className="text-xs opacity-80">
              No categories or products are deleted. Sample catalogues can
              replace these categories until you add your first product or turn
              off samples.
            </p>
          </div>
        ))}
    </fieldset>
  );
}
