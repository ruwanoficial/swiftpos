"use client";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Check, Eye, X } from "lucide-react";
import {
  initialStorefront,
  shopDesigns,
  STOREFRONT_THEMES,
  themeArt,
} from "@/lib/storeThemes.mjs";
import "./picker.css";

const Preview = dynamic(
  () => import("@/components/storefront/newline/ThemePreview"),
  { ssr: false, loading: () => <p role="status">Loading website preview…</p> },
);
export default function ThemePicker({ type, selected, shopName, onChange }) {
  const dialog = useRef(null);
  const [demo, show] = useState(null);
  const [expanded, expand] = useState(!selected);
  const recommended = shopDesigns[type];
  const choices = [...STOREFRONT_THEMES].sort(
    (a, b) => Number(b.id === recommended) - Number(a.id === recommended),
  );
  return (
    <section className="reg-themes">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">Website theme</h3>
        {selected && (
          <button
            className="text-blue-700 text-sm font-semibold"
            type="button"
            aria-expanded={expanded}
            onClick={() => expand(!expanded)}
          >
            {expanded ? "Show selected" : "Change theme"}
          </button>
        )}
      </div>
      <p className="text-xs text-gray-500 mt-1">
        {recommended
          ? "You can change your design now or later."
          : "Pick a layout to start with. Your shop type sets your POS categories."}
      </p>
      {choices
        .filter((t) => expanded || t.id === selected)
        .map((t) => (
          <div
            className="reg-option"
            key={t.id}
            data-selected={selected === t.id}
          >
            <button
              type="button"
              aria-pressed={selected === t.id}
              className="reg-select"
              onClick={() => onChange(t.id)}
            >
              <img src={themeArt(t.id)} alt="" loading="lazy" />
              <span>
                <strong>
                  {t.name}{" "}
                  {selected === t.id && <Check size={15} className="inline" />}
                </strong>
                {t.id === recommended && <small>Recommended</small>}
                <span>{t.desc}</span>
              </span>
            </button>
            <button
              type="button"
              className="reg-view"
              aria-label={"Preview " + t.name}
              onClick={() => {
                show(t);
                dialog.current.showModal();
              }}
            >
              <Eye size={16} />
              Preview
            </button>
          </div>
        ))}
      <dialog
        ref={dialog}
        className="reg-preview"
        aria-label="Website preview"
        onClose={() => show(null)}
      >
        {demo && (
          <>
            <div className="flex items-center gap-3 p-3 border-b border-gray-200">
              <strong className="mr-auto">{demo.name}</strong>
              <button
                className="px-3 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold"
                type="button"
                onClick={() => {
                  onChange(demo.id);
                  expand(false);
                  dialog.current.close();
                }}
              >
                Use theme
              </button>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => dialog.current.close()}
              >
                <X size={20} />
              </button>
            </div>
            <Preview
              demo
              shop={{
                id: "preview",
                name: shopName.trim() || "Your shop",
                slug: "preview",
              }}
              form={{
                ...initialStorefront(type, demo.id),
                storefront_show_prices: true,
                storefront_primary_color: "#102439",
                storefront_accent_color: "#63ceff",
              }}
            />
          </>
        )}
      </dialog>
    </section>
  );
}
