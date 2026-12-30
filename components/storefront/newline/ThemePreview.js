"use client";
import { havenSamples } from "./haven.mjs"
import { torqueSamples } from "./torque.mjs";
import { somaSamples } from "./soma.mjs";
import { signalSamples } from "./signal.mjs";
import { carePreview } from "./carepoint.mjs";
import { atelierSamples } from "./atelierSamples.mjs";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Monitor, Smartphone, RefreshCw } from "lucide-react";
import {recommendations,visibleCategories,starterSlug} from "@/lib/storeCategories.mjs"
import { designId,displaySettings } from "./designs.mjs";
import { loadPreview } from "./previewAction";
import Store from "./Store";
export default function ThemePreview({ demo=false,categoryPlan,form, shop, page = "home", setPage }) {
  const [mobile, setMobile] = useState(
      () => typeof window !== "undefined" && window.innerWidth <= 600,
    ),
    [raw, setData] = useState(),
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
    if(demo)return;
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
  }, [version, departments,demo]);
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
  const hidden=categoryPlan?.hide??form.theme_settings.categorySetup?.[designId(form.theme_settings)]
  const data=demo?{products:[],brands:[],empty:true,categories:recommendations[designId(ts)].map(name=>({id:starterSlug(name),slug:starterSlug(name),name}))}:raw&&{...raw,categories:[
    ...visibleCategories(raw.categories,raw.populated?.map(category=>({category}))??raw.products,hidden),
    ...(categoryPlan?.add||[]).filter(name=>!raw.categories.some(c=>c.name===name)).map(name=>({id:starterSlug(name),name,slug:starterSlug(name)}))
  ]}
  const options = Object.entries({
    home: "Homepage",
    products: "Products",
    about: "About",
    contact: "Contact",
    faq: "FAQs",
    delivery: "Delivery",
    returns: "Returns",
    privacy: "Privacy",
    terms: "Terms",
  }).filter(
    ([key]) =>
      ts[key]?.enabled !== false &&
      ts.newline?.[key] !== false &&
      !(key === "delivery" && ["carepoint", "freshmart"].includes(ts.template)),
  );
  const current = options.some(([k]) => k === page) ? page : "home";
  useEffect(() => {
    doc?.defaultView?.scrollTo(0, 0);
  }, [current, doc]);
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
    address:
      ts.contact.address ||
      [shop.address_line1, shop.city].filter(Boolean).join(", "),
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
        <strong>{demo?"Sample catalogue":"Live preview"}</strong>
        {setPage && (
          <select
            aria-label="Preview page"
            value={current}
            onChange={(e) => setPage(e.target.value)}
          >
            {options.map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
        )}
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
              key={(ts.template || "newline") + current}
              preview
              shop={preview}
              page={current}
              {...(ts.template==="haven"&&ts.haven?.samples!==false&&data.empty?havenSamples(preview,true):ts.template === "torque" &&
              ts.torque?.samples !== false &&
              data.empty
                ? torqueSamples(preview, true)
                : ts.template === "soma" &&
                    ts.soma?.samples !== false &&
                    data.empty
                  ? somaSamples(preview, true)
                  : ts.template === "signal" &&
                      ts.signal?.samples !== false &&
                      data.empty
                    ? signalSamples(preview, true)
                    : ts.template === "carepoint"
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
        Scroll to inspect this page. Links and purchases are disabled.
      </p>
    </div>
  );
}
