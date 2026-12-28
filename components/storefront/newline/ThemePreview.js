"use client";
import {torqueSamples} from "./torque.mjs";
import {somaSamples} from "./soma.mjs";
import {signalSamples} from "./signal.mjs";
import { carePreview } from "./carepoint.mjs";
import { atelierSamples } from "./atelierSamples.mjs";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Monitor, Smartphone, RefreshCw } from "lucide-react";
import { displaySettings } from "./designs.mjs";
import { loadPreview } from "./previewAction";
import Store from "./Store";
export default function ThemePreview({ form, shop }) {
  const [mobile, setMobile] = useState(false),
    [data, setData] = useState(),
    [doc, setDoc] = useState(),
    [size, setSize] = useState(0),
    [version, reload] = useState(0);
  const frame = useRef();
  const departments =
    form.theme_settings.template === "carepoint"
      ? JSON.stringify(
          Object.keys(form.theme_settings.carepoint?.departments || {}).filter(
            (id) => form.theme_settings.carepoint.departments[id],
          ),
        )
      : null;
  useEffect(() => {
    let active = true;
    loadPreview(false, departments ? JSON.parse(departments) : null)
      .then((v) => {
        if (active) setData(v);
      })
      .catch(() => {
        if (active) setData(null);
      });
    return () => {
      active = false;
    };
  }, [version, departments]);
  useEffect(() => {
    const el = frame.current;
    const observer = new ResizeObserver(() => setSize(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  function prepare(e) {
    const d = e.currentTarget.contentDocument;
    d.documentElement.className = document.documentElement.className.replace(
      /\bdark\b/g,
      "",
    );
    for (const node of document.querySelectorAll(
      'link[rel="stylesheet"], style',
    ))
      d.head.append(node.cloneNode(true));
    d.body.style.margin = "0";
    d.body.style.overflowX = "hidden";
    d.addEventListener(
      "click",
      (e) => {
        if (e.target.closest("a")) e.preventDefault();
      },
      true,
    );
    d.addEventListener(
      "submit",
      (e) => {
        e.preventDefault();
        e.stopPropagation();
      },
      true,
    );
    setDoc(d);
  }
  const width = mobile ? 390 : 1280,
    scale = Math.min(1, size / width);
  const ts = displaySettings(form.theme_settings);
  const preview = {
    id: shop.id,
    slug: shop.slug,
    name: shop.name,
    logo: form.logo_url,
    description: form.description,
    tagline: form.storefront_tagline,
    announcement: form.storefront_announcement,
    phone: ts.contact.phone || shop.phone,
    email: ts.contact.email || shop.email,
    address: ts.contact.address,
    whatsapp: form.whatsapp,
    currency: shop.currency || "LKR",
    color: form.storefront_primary_color,
    accent: form.storefront_accent_color,
    prices: form.storefront_show_prices,
    orders: form.storefront_allow_orders && form.storefront_show_prices,
    ts: {
      ...ts,
      social: Object.fromEntries(
        ["facebook", "instagram", "youtube", "tiktok"].map((k) => [
          k,
          form["social_" + k],
        ]),
      ),
    },
  };
  return (
    <div className="studio-preview">
      <div className="studio-controls">
        <strong>Live preview</strong>
        <button
          type="button"
          aria-label="Desktop preview"
          aria-pressed={!mobile}
          onClick={() => setMobile(false)}
        >
          <Monitor size={18} />
        </button>
        <button
          type="button"
          aria-label="Mobile preview"
          aria-pressed={mobile}
          onClick={() => setMobile(true)}
        >
          <Smartphone size={18} />
        </button>
        <button
          type="button"
          aria-label="Refresh inventory"
          onClick={() => reload((v) => v + 1)}
        >
          <RefreshCw size={16} />
        </button>
      </div>
      {data === null && (
        <p role="alert">
          Couldn’t load products. Refresh inventory to try again.
        </p>
      )}
      <div ref={frame} className="studio-window">
        <iframe
          title="Storefront homepage preview"
          srcDoc="<!DOCTYPE html><html><head></head><body></body></html>"
          onLoad={prepare}
          style={{
            width,
            maxWidth: "none",
            height: scale ? (frame.current?.clientHeight || 600) / scale : 600,
            transform: "scale(" + scale + ")",
            transformOrigin: "top left",
            marginLeft: Math.max(0, (size - width) / 2),
          }}
        />
        {doc &&
          data &&
          createPortal(
            <Store
              key={ts.template || "newline"}
              preview
              shop={preview}
              page="home"
              {...(ts.template==="torque"&&ts.torque?.samples!==false&&data.empty?torqueSamples(preview,true):ts.template==="soma"&&ts.soma?.samples!==false&&data.empty?somaSamples(preview,true):ts.template==="signal"&&ts.signal?.samples!==false&&data.empty?signalSamples(preview,true):ts.template === "carepoint"
                ? carePreview(preview, data)
                : ts.template === "atelier" &&
                    ts.atelier?.samples !== false &&
                    data.empty
                  ? atelierSamples(preview, true)
                  : data)}
            />,
            doc.body,
          )}
      </div>
      <p className="text-xs text-center py-2">
        Scroll to inspect the homepage. Links and purchases are disabled.
      </p>
    </div>
  );
}
