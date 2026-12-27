"use client";
import { editions } from "@/components/storefront/newline/catalog.mjs";
import { Editor, OnlineInbox } from "@/components/storefront/newline/Editor";

import { useState, useEffect } from "react";
import {
  Globe, ExternalLink, Copy, Check, Package, ShoppingBag,
  Eye, BarChart2, Palette, Settings, FileText, QrCode,
  Loader2, Image, Phone, Mail, MapPin, Clock, Save,
} from "lucide-react";

// Inline SVG icons not in lucide-react
const InstagramIcon = () => (
  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
  </svg>
);
const FacebookIcon = () => (
  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);
const YoutubeIcon = () => (
  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);
const TikTokIcon = () => (
  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.27 8.27 0 004.84 1.54V6.79a4.85 4.85 0 01-1.07-.1z"/>
  </svg>
);
import { createClient } from "@/lib/supabase/client";

const TABS = [
  { id: "overview",    label: "Overview",    icon: BarChart2 },
  { id: "design",      label: "Themes",      icon: Palette },
  { id: "content",     label: "Customize",     icon: FileText },
  { id: "categories",  label: "Categories",  icon: Package },
  { id: "settings",    label: "Settings",    icon: Settings },
];

const THEMES = ['breeze','luxe','fresh','bold','bistro'].map(id=>({id,name:id[0].toUpperCase()+id.slice(1)}));

const SHOP_CATEGORIES = [
  { id: "retail", label: "Retail" }, { id: "restaurant", label: "Restaurant" },
  { id: "grocery", label: "Grocery" }, { id: "fashion", label: "Fashion" },
  { id: "electronics", label: "Electronics" }, { id: "beauty", label: "Beauty" },
  { id: "services", label: "Services" }, { id: "other", label: "Other" },
];

const PALETTE_PRESETS = [
  { name: "Violet", primary: "#7C3AED", accent: "#A855F7" },
  { name: "Indigo", primary: "#4338CA", accent: "#6366F1" },
  { name: "Sky",    primary: "#0369A1", accent: "#0EA5E9" },
  { name: "Teal",   primary: "#0F766E", accent: "#14B8A6" },
  { name: "Rose",   primary: "#BE123C", accent: "#F43F5E" },
  { name: "Amber",  primary: "#B45309", accent: "#F59E0B" },
  { name: "Green",  primary: "#15803D", accent: "#22C55E" },
  { name: "Slate",  primary: "#334155", accent: "#64748B" },
  { name: "Gold",   primary: "#c8a96e", accent: "#e8d5a3" },
  { name: "Bistro", primary: "#c8922a", accent: "#e8b84b" },
];

const fmtAmt = (n) => `Rs. ${Number(n ?? 0).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

import { normalizeDomainInput, domainError } from "@/lib/utils/domains.mjs";

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-700 transition-colors">
      {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
    </button>
  );
}

function Toggle({ value, onChange }) {
  return (
    <button onClick={() => onChange(!value)}
      className={`relative w-12 h-6 rounded-full transition-colors ${value ? "bg-violet-600" : "bg-gray-200"}`}>
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${value ? "translate-x-6" : ""}`} />
    </button>
  );
}

function SaveButton({ onSave, saving, saved }) {
  return (
    <div className="flex items-center gap-3 pt-2">
      <button onClick={onSave} disabled={saving}
        className="flex items-center gap-2 px-6 py-2.5 bg-violet-600 text-white font-semibold text-sm rounded-xl hover:bg-violet-700 disabled:opacity-50 transition-colors">
        {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
        {saving ? "Saving…" : "Save Changes"}
      </button>
      {saved && <span className="text-sm text-emerald-600 font-medium flex items-center gap-1"><Check size={14} /> Saved!</span>}
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
      {hint && <p className="text-[11px] text-gray-400 mb-1.5">{hint}</p>}
      {children}
    </div>
  );
}

const INPUT = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400";
const TEXTAREA = `${INPUT} resize-none`;

// ── Overview Tab ─────────────────────────────────────────────────────────────
function OverviewTab({ shop, storefrontOrders, recentOrders, productCount }) {
  const [origin, setOrigin] = useState("");
  useEffect(() => { setOrigin(window.location.origin); }, []);
  const storeUrl = shop?.storefront_custom_domain ? "https://"+normalizeDomainInput(shop.storefront_custom_domain) : shop?.slug ? `${origin}/store/${shop.slug}` : null;
  const isLive = shop?.storefront_enabled;

  return (
    <div className="space-y-6">
      <div className={`rounded-2xl p-5 border-2 ${isLive ? "bg-emerald-50 border-emerald-200" : "bg-gray-50 border-gray-200"}`}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isLive ? "bg-emerald-200" : "bg-gray-200"}`}>
              <Globe size={18} className={isLive ? "text-emerald-700" : "text-gray-500"} />
            </div>
            <div>
              <p className={`font-semibold text-sm ${isLive ? "text-emerald-800" : "text-gray-600"}`}>
                {isLive ? "Your store is live" : "Store is offline"}
              </p>
              {storeUrl && <p className="text-xs text-gray-500 font-mono">{storeUrl}</p>}
            </div>
          </div>
          {storeUrl && (
            <div className="flex items-center gap-2">
              <CopyBtn text={storeUrl} />
              <a href={storeUrl} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                <ExternalLink size={12} /> Visit Store
              </a>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Live Products", value: productCount, icon: Package, color: "text-violet-600", bg: "bg-violet-100" },
          { label: "Online Orders", value: storefrontOrders.length, icon: ShoppingBag, color: "text-sky-600", bg: "bg-sky-100" },
          { label: "Store Views", value: "—", icon: Eye, color: "text-emerald-600", bg: "bg-emerald-100" },
          { label: "Conversion", value: "—", icon: BarChart2, color: "text-amber-600", bg: "bg-amber-100" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-gray-500">{s.label}</span>
              <div className={`w-8 h-8 ${s.bg} rounded-xl flex items-center justify-center`}>
                <s.icon size={15} className={s.color} />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">Recent Orders</h2>
        </div>
        {recentOrders.length === 0 ? (
          <div className="p-10 text-center text-gray-400 text-sm">No orders yet</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                {["Order", "Status", "Method", "Total"].map(h => (
                  <th key={h} className={`px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide ${h === "Total" ? "text-right" : "text-left"}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentOrders.map(o => (
                <tr key={o.id} className="hover:bg-gray-50/50">
                  <td className="px-5 py-3 font-mono text-xs font-semibold text-violet-700">{o.order_number}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${o.status === "completed" ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>{o.status}</span>
                  </td>
                  <td className="px-5 py-3 text-gray-500 capitalize">{o.payment_method ?? "—"}</td>
                  <td className="px-5 py-3 text-right font-semibold text-gray-900">{fmtAmt(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ── Design Tab (Theme + Colors) ───────────────────────────────────────────────
function DesignTab({ shop, onUpdate, customize }) {
  const [selectedTheme, setSelectedTheme] = useState(shop?.storefront_theme ?? "newline");
  const [edition, setEdition] = useState("newline");
  const [selectedCategory, setSelectedCategory] = useState(shop?.shop_category ?? "retail");
  const [primaryColor, setPrimaryColor] = useState(shop?.storefront_primary_color ?? "#7C3AED");
  const [accentColor, setAccentColor]   = useState(shop?.storefront_accent_color  ?? "#A855F7");
  const [tagline, setTagline] = useState(shop?.storefront_tagline ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  async function handleSave() {
    setSaving(true);
    const supabase = createClient();
    const style = selectedTheme==="newline" ? {
      theme_settings:{...shop.theme_settings,newline:{...shop.theme_settings?.newline,edition}}
    } : {};
    const { error: saveError } = await supabase.from("shops").update({
      ...style,
      storefront_theme: selectedTheme,
      shop_category: selectedCategory,
      storefront_primary_color: primaryColor,
      storefront_accent_color: accentColor,
      storefront_tagline: tagline,
    }).eq("id", shop.id).select("id").single();
    if(saveError){setSaving(false);alert(saveError.message.includes("chk_storefront_theme")?"This layout needs the PC Mart database update. Contact your SwiftPOS administrator.":"Storefront settings were not saved. "+saveError.message);return;}
    setSaved(true); setTimeout(() => setSaved(false), 2500);
    onUpdate({ ...style, storefront_theme: selectedTheme, shop_category: selectedCategory, storefront_primary_color: primaryColor, storefront_accent_color: accentColor, storefront_tagline: tagline });
    setSaving(false);
  }

  return (
    <div className="space-y-6">
      {/* Shop category */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-800 mb-1">Shop Category</h3>
        <p className="text-xs text-gray-500 mb-4">Choose the closest match for your business.</p>
        <div className="flex flex-wrap gap-2">
          {SHOP_CATEGORIES.map(cat => (
            <button key={cat.id} onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all ${
                selectedCategory === cat.id ? "border-violet-500 bg-violet-50 text-violet-700" : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-sm space-y-4">
        <h3 className="font-semibold text-gray-900">Storefront themes</h3>
        <p className="text-sm text-gray-600">Choose a layout, save it and open Customize to edit your menu, banners and homepage. Your POS supplies categories and products.</p>
        <div className="grid gap-4 max-w-lg">
          {editions.map(t=>{
            const chosen=selectedTheme==='newline' && edition===t.id
            return <button type="button" key={t.id} aria-pressed={chosen}
             onClick={()=>{setSelectedTheme('newline');setEdition(t.id);setPrimaryColor(t.color);setAccentColor(t.color);setSaved(false)}}
             className={'rounded-xl overflow-hidden text-left border-2 transition hover:shadow-lg '+(chosen?'border-violet-600':'border-gray-200')}>
              <div className="relative h-36 bg-slate-950">
                <img className="w-full h-full object-cover" alt="" src={'/themes/newline/'+t.image+'.webp'}/>
                {chosen&&<span className="absolute top-2 right-2 bg-violet-600 p-1 text-white rounded-full"><Check size={16}/></span>}
              </div>
              <div className="p-3"><strong className="text-gray-900">{t.name}</strong><p className="text-xs text-gray-600 mt-1">{t.detail}</p></div>
            </button>
          })}
        </div>

      </section>

      {/* Colors */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-800 mb-1">Brand Colors</h3>
        <p className="text-xs text-gray-500 mb-4">Pick presets or enter any hex color. Applied on top of the theme palette.</p>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 mb-4">
          {PALETTE_PRESETS.map(p => (
            <button key={p.name}
              onClick={() => { setPrimaryColor(p.primary); setAccentColor(p.accent); }}
              className={`aspect-square rounded-xl border-2 transition-all ${primaryColor === p.primary ? "border-gray-800 scale-105" : "border-transparent hover:border-gray-300"}`}
              style={{ background: `linear-gradient(135deg,${p.primary},${p.accent})` }}
              title={p.name}
            />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Primary Color", val: primaryColor, set: setPrimaryColor },
            { label: "Accent Color",  val: accentColor,  set: setAccentColor },
          ].map(f => (
            <div key={f.label}>
              <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
              <div className="flex items-center gap-2">
                <input type="color" value={f.val} onChange={e => f.set(e.target.value)}
                  className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer p-0.5" />
                <input type="text" value={f.val} onChange={e => f.set(e.target.value)}
                  className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-400" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tagline */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-800 mb-4">Store Tagline</h3>
        <input value={tagline} onChange={e => setTagline(e.target.value)}
          placeholder="e.g. Fresh products delivered daily"
          className={INPUT} />
        <p className="text-xs text-gray-400 mt-1.5">Shown as a badge / subtitle on the homepage hero.</p>
      </div>

      <SaveButton onSave={handleSave} saving={saving} saved={saved} />
      {selectedTheme==='newline'&&shop.storefront_theme===selectedTheme&&edition==='newline'&&
        <button type="button" onClick={customize} className="rounded-xl bg-violet-600 text-white font-semibold px-5 py-3">Customize menu and homepage</button>}
    </div>
  );
}

// ── Content Tab ───────────────────────────────────────────────────────────────
function ContentTab({ shop, onUpdate, categories }) {
  const initTs = shop?.theme_settings ?? {};
  const [newline, setNewline] = useState(initTs.newline ?? {});

  const [hero, setHero] = useState({
    heading:       initTs?.hero?.heading       ?? "",
    subheading:    initTs?.hero?.subheading    ?? "",
    cta_label:     initTs?.hero?.cta_label     ?? "",
    bg_image_url:  initTs?.hero?.bg_image_url  ?? "",
  });

  const [about, setAbout] = useState({
    enabled:   initTs?.about?.enabled   ?? true,
    title:     initTs?.about?.title     ?? "About Us",
    body:      initTs?.about?.body      ?? "",
    image_url: initTs?.about?.image_url ?? "",
  });

  const [contact, setContact] = useState({
    enabled:   initTs?.contact?.enabled   ?? true,
    phone:     initTs?.contact?.phone     ?? shop?.phone ?? "",
    email:     initTs?.contact?.email     ?? shop?.email ?? "",
    address:   initTs?.contact?.address   ?? shop?.address_line1 ?? "",
    hours:     initTs?.contact?.hours     ?? "",
    map_query: initTs?.contact?.map_query ?? "",
    maps_url:  initTs?.contact?.maps_url  ?? "",
  });

  const [social, setSocial] = useState({
    instagram: initTs?.social?.instagram ?? shop?.social_instagram ?? "",
    facebook:  initTs?.social?.facebook  ?? shop?.social_facebook  ?? "",
    tiktok:    initTs?.social?.tiktok    ?? shop?.social_tiktok    ?? "",
    youtube:   initTs?.social?.youtube   ?? shop?.social_youtube   ?? "",
  });

  const [sections, setSections] = useState({
    show_featured:    initTs?.sections?.show_featured    ?? true,
    show_categories:  initTs?.sections?.show_categories  ?? true,
    show_new_arrivals: initTs?.sections?.show_new_arrivals ?? true,
  });

  const [announcement, setAnnouncement] = useState(shop?.storefront_announcement ?? "");
  const [description,  setDescription]  = useState(shop?.description ?? "");
  const [saving, setSaving] = useState(false);
  const [saved,  setSaved]  = useState(false);

  const setH = (k, v) => setHero(p => ({ ...p, [k]: v }));
  const setA = (k, v) => setAbout(p => ({ ...p, [k]: v }));
  const setC = (k, v) => setContact(p => ({ ...p, [k]: v }));
  const setS = (k, v) => setSocial(p => ({ ...p, [k]: v }));
  const setSec = (k, v) => setSections(p => ({ ...p, [k]: v }));

  async function handleSave() {
    setSaving(true);
    const supabase = createClient();
    const ts = { ...initTs, hero, about, contact, social, sections, newline };
    const { error: saveError } = await supabase.from("shops").update({
      theme_settings: ts,
      description,
      storefront_announcement: announcement,
      social_instagram: social.instagram || null,
      social_facebook:  social.facebook  || null,
      social_tiktok:    social.tiktok    || null,
      social_youtube:   social.youtube   || null,
    }).eq("id", shop.id).select("id").single();
    if(saveError){setSaving(false);alert("Storefront settings were not saved. "+saveError.message);return;}
    setSaved(true); setTimeout(() => setSaved(false), 2500);
    onUpdate({ theme_settings: ts, description, storefront_announcement: announcement });
    setSaving(false);
  }

  return (
    <div className="space-y-5">

      {/* Announcement banner */}
      <Section title="📢 Announcement Banner" hint="Shown at the very top of every store page.">
        <Field label="Banner Text" hint="Leave empty to hide the banner.">
          <input value={announcement} onChange={e => setAnnouncement(e.target.value)}
            placeholder="e.g. Free delivery on orders over Rs. 2,000 🎉"
            className={INPUT} />
        </Field>
        <Field label="Store Description" hint="Short description shown in footer and SEO.">
          <textarea value={description} onChange={e => setDescription(e.target.value)}
            rows={3} placeholder="What your store is about…" className={TEXTAREA} />
        </Field>
      </Section>

      {/* Hero section */}
      <Section title="🦸 Hero Section" hint="Controls the big banner on your store homepage.">
        <Field label="Heading" hint="Overrides your shop name. Leave blank to use shop name.">
          <input value={hero.heading} onChange={e => setH("heading", e.target.value)}
            placeholder={shop.name} className={INPUT} />
        </Field>
        <Field label="Subheading" hint="Overrides shop description in the hero.">
          <input value={hero.subheading} onChange={e => setH("subheading", e.target.value)}
            placeholder={shop.description || "Your tagline or welcome message"}
            className={INPUT} />
        </Field>
        <Field label="CTA Button Label" hint='Default: "Shop All Products"'>
          <input value={hero.cta_label} onChange={e => setH("cta_label", e.target.value)}
            placeholder="Shop All Products" className={INPUT} />
        </Field>
        <Field label="Hero Background Image URL" hint="Optional full-width image behind the hero text. Use a high-res landscape image.">
          <div className="flex gap-2">
            <input value={hero.bg_image_url} onChange={e => setH("bg_image_url", e.target.value)}
              placeholder="https://…" className={INPUT} />
            <Image size={16} className="shrink-0 self-center text-gray-400" />
          </div>
          {hero.bg_image_url && (
            <div className="mt-2 rounded-xl overflow-hidden h-28 bg-gray-100">
              <img src={hero.bg_image_url} alt="Hero preview" className="w-full h-full object-cover" onError={e => e.target.style.display = "none"} />
            </div>
          )}
        </Field>
      </Section>

      {/* Sections toggles */}
      <Section title="📦 Homepage Sections">
        {[
          { key: "show_featured",     label: "Featured Products",  desc: "Show your handpicked featured products" },
          { key: "show_categories",   label: "Category navigation",       desc: "Show category browsing section" },
          { key: "show_new_arrivals", label: "New Arrivals",        desc: "Show recently added products" },
        ].map(opt => (
          <div key={opt.key} className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium text-gray-800">{opt.label}</p>
              <p className="text-xs text-gray-400">{opt.desc}</p>
            </div>
            <Toggle value={sections[opt.key]} onChange={v => setSec(opt.key, v)} />
          </div>
        ))}
      </Section>

      {/* About page */}
      <Section
        title="📖 About Page"
        titleRight={
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">{about.enabled ? "Enabled" : "Disabled"}</span>
            <Toggle value={about.enabled} onChange={v => setA("enabled", v)} />
          </div>
        }
        hint="Adds an About page to your store and an entry in the navigation.">
        <Field label="Page Title">
          <input value={about.title} onChange={e => setA("title", e.target.value)}
            placeholder="About Us" className={INPUT} disabled={!about.enabled} />
        </Field>
        <Field label="Story / Description" hint="Your brand story, mission, and values.">
          <textarea value={about.body} onChange={e => setA("body", e.target.value)}
            rows={6} placeholder="Tell your story…" className={TEXTAREA} disabled={!about.enabled} />
        </Field>
        <Field label="Image URL" hint="Photo of your team, shop, or product. Landscape recommended.">
          <input value={about.image_url} onChange={e => setA("image_url", e.target.value)}
            placeholder="https://…" className={INPUT} disabled={!about.enabled} />
          {about.image_url && (
            <div className="mt-2 rounded-xl overflow-hidden h-32 bg-gray-100">
              <img src={about.image_url} alt="About preview" className="w-full h-full object-cover" onError={e => e.target.style.display = "none"} />
            </div>
          )}
        </Field>
      </Section>

      {/* Contact page */}
      <Section
        title="📞 Contact Page"
        titleRight={
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">{contact.enabled ? "Enabled" : "Disabled"}</span>
            <Toggle value={contact.enabled} onChange={v => setC("enabled", v)} />
          </div>
        }
        hint="Adds a Contact page and entry in the navigation and footer.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Phone Number">
            <div className="relative">
              <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={contact.phone} onChange={e => setC("phone", e.target.value)}
                placeholder="+94 77 000 0000" className={`${INPUT} pl-8`} disabled={!contact.enabled} />
            </div>
          </Field>
          <Field label="Email Address">
            <div className="relative">
              <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={contact.email} onChange={e => setC("email", e.target.value)}
                placeholder="hello@yourstore.com" className={`${INPUT} pl-8`} disabled={!contact.enabled} />
            </div>
          </Field>
          <Field label="Address" hint="Full street address.">
            <div className="relative">
              <MapPin size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={contact.address} onChange={e => setC("address", e.target.value)}
                placeholder="123 Main St, Colombo 3" className={`${INPUT} pl-8`} disabled={!contact.enabled} />
            </div>
          </Field>
          <Field label="Google Maps URL" hint="Link from Google Maps → Share → Copy link.">
            <input value={contact.maps_url} onChange={e => setC("maps_url", e.target.value)}
              placeholder="https://maps.google.com/…" className={INPUT} disabled={!contact.enabled} />
          </Field>
        </div>
        <Field label="Map location" hint="Enter the exact place name and town or latitude, longitude. Leave blank to use the address. The Maps URL above opens directions."><input className={INPUT} value={contact.map_query} onChange={e=>setC("map_query",e.target.value)} disabled={!contact.enabled} /></Field>
        <Field label="Opening Hours" hint="One line per day. e.g. Mon–Fri: 9am–6pm">
          <div className="relative">
            <Clock size={13} className="absolute left-3 top-3 text-gray-400" />
            <textarea value={contact.hours} onChange={e => setC("hours", e.target.value)}
              rows={3} placeholder={"Mon–Fri: 9am – 6pm\nSat: 10am – 4pm\nSun: Closed"}
              className={`${TEXTAREA} pl-8`} disabled={!contact.enabled} />
          </div>
        </Field>
      </Section>

      {/* Social links */}
      <Section title="📲 Social Media" hint="Shown in footer and About page. Enter handles only (without @).">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Instagram">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><InstagramIcon /></span>
              <input value={social.instagram} onChange={e => setS("instagram", e.target.value)}
                placeholder="yourhandle" className={`${INPUT} pl-8`} />
            </div>
          </Field>
          <Field label="Facebook">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><FacebookIcon /></span>
              <input value={social.facebook} onChange={e => setS("facebook", e.target.value)}
                placeholder="yourpage" className={`${INPUT} pl-8`} />
            </div>
          </Field>
          <Field label="TikTok">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><TikTokIcon /></span>
              <input value={social.tiktok} onChange={e => setS("tiktok", e.target.value)}
                placeholder="yourhandle" className={`${INPUT} pl-8`} />
            </div>
          </Field>
          <Field label="YouTube">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><YoutubeIcon /></span>
              <input value={social.youtube} onChange={e => setS("youtube", e.target.value)}
                placeholder="Full URL or channel handle" className={`${INPUT} pl-8`} />
            </div>
          </Field>
        </div>
      </Section>

      {shop.storefront_theme==="newline" && <Editor categories={categories} value={newline} change={(k,v)=>setNewline(prev=>({...prev,[k]:v}))}/>}
      <SaveButton onSave={handleSave} saving={saving} saved={saved} />
    </div>
  );
}

function Section({ title, hint, titleRight, children }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-gray-800">{title}</h3>
          {hint && <p className="text-xs text-gray-400 mt-0.5">{hint}</p>}
        </div>
        {titleRight}
      </div>
      {children}
    </div>
  );
}

// ── Settings Tab ─────────────────────────────────────────────────────────────
function SettingsTab({ shop, onUpdate }) {
  const [bank,setBank]=useState(shop.theme_settings?.newline??{})
  const prepaid=shop.storefront_theme==="newline"&&bank.prepay===true
  const bankFields={bankName:"Bank",branch:"Branch",accountName:"Account holder",accountNumber:"Account number"}
  const [storefront_enabled, setEnabled] = useState(shop?.storefront_enabled ?? false);
  const [show_prices, setShowPrices]   = useState(shop?.storefront_show_prices ?? true);
  const [fee,setFee]=useState(shop?.storefront_delivery_fee??0);
  const [minimum,setMinimum]=useState(shop?.storefront_min_order??0);
  const [allow_orders, setAllowOrders] = useState(shop?.storefront_allow_orders ?? false);
  const [storefrontDomain, setStorefrontDomain] = useState(shop?.storefront_custom_domain ?? "");
  const [posDomain, setPosDomain] = useState(shop?.pos_custom_domain ?? "");
  const [saving, setSaving] = useState(false);
  const [saved,  setSaved]  = useState(false);

  async function handleSave() {
    setSaving(true);
    const supabase = createClient();
    const problem=domainError(storefrontDomain,posDomain);
    if(problem){setSaving(false);alert(problem);return;}
    if(prepaid){
      if(!["bankName","accountName","accountNumber"].every(k=>bank[k]?.trim())){setSaving(false);alert("Complete bank, account holder and account number.");return;}
      const {error}=await supabase.from("storefront_orders").select("buyer_id,tracking_number").eq("shop_id",shop.id).limit(0)
      if(error){setSaving(false);alert("Bank transfers require the SwiftPOS phase 15 database update.");return;}
    }
    const { error: saveError } = await supabase.from("shops").update({
      storefront_enabled,
      storefront_show_prices: show_prices,
      ...(shop.storefront_theme==="newline"?{theme_settings:{...shop.theme_settings,newline:bank}}:{}),
      storefront_allow_orders: allow_orders, storefront_delivery_fee:Number(fee), storefront_min_order:Number(minimum),
      storefront_custom_domain: normalizeDomainInput(storefrontDomain) || null,
      pos_custom_domain: normalizeDomainInput(posDomain) || null,
    }).eq("id", shop.id).select("id").single();
    if(saveError){setSaving(false);alert("Storefront settings were not saved. "+saveError.message);return;}
    const normalizedDomains = {
      storefront_custom_domain: normalizeDomainInput(storefrontDomain) || "",
      pos_custom_domain: normalizeDomainInput(posDomain) || "",
    };
    setStorefrontDomain(normalizedDomains.storefront_custom_domain);
    setPosDomain(normalizedDomains.pos_custom_domain);
    setSaved(true); setTimeout(() => setSaved(false), 2000);
    onUpdate({
      storefront_enabled,
      storefront_show_prices: show_prices,
      ...(shop.storefront_theme==="newline"?{theme_settings:{...shop.theme_settings,newline:bank}}:{}),
      storefront_allow_orders: allow_orders, storefront_delivery_fee:Number(fee), storefront_min_order:Number(minimum),
      ...normalizedDomains,
    });
    setSaving(false);
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
        <h3 className="font-semibold text-gray-800">Store Options</h3>
        {shop.storefront_theme==="newline"&&<div className="rounded-xl bg-sky-50 p-4 space-y-3 text-gray-900">
          <label className="flex items-center gap-3 font-semibold"><input type="checkbox" checked={prepaid} onChange={e=>{
             setBank({...bank,prepay:e.target.checked})
             if(e.target.checked){setShowPrices(true);setAllowOrders(true)}
          }}/>Bank transfer before packing</label>
          <p className="text-sm">{prepaid?"Customers sign in and transfer the product subtotal only. Verify the deposit in Overview before packing. The buyer pays the courier separately on arrival.":"With this option off, checkout uses cash on delivery."}</p>
          {prepaid&&<div className="grid gap-3 sm:grid-cols-2">{Object.entries(bankFields).map(([k,label])=><label key={k} className="text-sm">{label}<input maxLength={100} value={bank[k]??""} className={INPUT} onChange={e=>setBank({...bank,[k]:e.target.value})}/></label>)}</div>}
          {(!allow_orders||!show_prices)&&<p className="text-amber-800">Enable Show Prices and Accept Online Orders to display purchase buttons.</p>}
        </div>}
        {[
          { val: storefront_enabled, set: setEnabled, label: "Store Online", desc: "Toggle your storefront on or off for customers" },
          { val: show_prices, set: setShowPrices,     label: "Show Prices",  desc: "Display product prices publicly" },
          { val: allow_orders, set: setAllowOrders,   label: "Accept Online Orders", desc: "Let customers place orders via your storefront" },
        ].map(opt => (
          <div key={opt.label} className="flex items-center justify-between py-1">
            <div>
              <p className="text-sm font-medium text-gray-800">{opt.label}</p>
              <p className="text-xs text-gray-400">{opt.desc}</p>
            </div>
            <Toggle value={opt.val} onChange={opt.set} />
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
        <h3 className="font-semibold text-gray-800">Custom Domains</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Storefront domain" hint="Customer-facing website, e.g. myshop.lk or www.myshop.lk">
            <input
              value={storefrontDomain}
              onChange={e => setStorefrontDomain(e.target.value)}
              placeholder="myshop.lk"
              className={INPUT}
            />
          </Field>
          <Field label="POS/admin domain" hint="Private POS login URL, e.g. pos.myshop.lk">
            <input
              value={posDomain}
              onChange={e => setPosDomain(e.target.value)}
              placeholder="pos.myshop.lk"
              className={INPUT}
            />
          </Field>
        </div>
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs text-blue-800 space-y-2">
          <p className="font-semibold">Connect your shop domain</p>
          <p>Save the customer domain here and enable the storefront. Leave POS blank to keep using SwiftPOS for staff.</p>
          <p>In Vercel, add the root domain and www to this production project under Settings → Domains. Add the POS address separately if needed.</p>
          <p>At your DNS provider, use the exact records Vercel displays for each address. Wait for Valid Configuration and HTTPS, then test both addresses.</p>
        </div>
      </div>

      {/* Store URL display */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-800 mb-3">Store URL</h3>
        <div className="flex items-center gap-0">
          <span className="px-3 py-2.5 bg-gray-100 border border-r-0 border-gray-200 rounded-l-xl text-sm text-gray-500">/store/</span>
          <div className="flex-1 border border-gray-200 rounded-r-xl px-3 py-2.5 text-sm text-gray-700 font-mono bg-gray-50">
            {shop?.slug || "—"}
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-1.5">Slug is set during onboarding and cannot be changed here.</p>
      </div>

      {shop?.slug && (
        <div className="bg-violet-50 rounded-2xl p-5 border border-violet-100">
          <div className="flex items-center gap-3">
            <QrCode size={20} className="text-violet-600 shrink-0" />
            <div>
              <p className="font-medium text-violet-800 text-sm">Share your store</p>
              <p className="text-xs text-violet-600 mt-0.5">Print a QR code pointing to your storefront and place it in your shop for easy access.</p>
            </div>
          </div>
        </div>
      )}

      {!prepaid&&<Field label="Delivery fee (0 to confirm by phone)"><input type="number" min="0" step="0.01" value={fee} onChange={e=>setFee(Math.max(0,Number(e.target.value)))}/></Field>}
      <Field label="Minimum order"><input type="number" min="0" value={minimum} onChange={e=>setMinimum(Math.max(0,Number(e.target.value)))}/></Field>
      <SaveButton onSave={handleSave} saving={saving} saved={saved} />
    </div>
  );
}

// ── Categories Tab ────────────────────────────────────────────────────────────
function CategoriesTab({ shop }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null); // category id being saved
  const [saved, setSaved] = useState(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from("categories")
        .select("id, name, slug, image_url, description, sort_order, show_on_storefront, is_active")
        .eq("shop_id", shop.id)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      setCategories(data ?? []);
      setLoading(false);
    }
    if (shop?.id) load();
  }, [shop?.id]);

  function updateLocal(id, field, value) {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c));
  }

  async function saveCategory(cat) {
    setSaving(cat.id);
    const supabase = createClient();
    const {error} = await supabase.from("categories").update({
      image_url: cat.image_url || null,
      description: cat.description || null,
      sort_order: Number(cat.sort_order) || 0,
      show_on_storefront: cat.show_on_storefront,
    }).eq("id", cat.id).eq("shop_id",shop.id).select("id").single();
    if(error){setSaving(null);alert(error.message);return;}
    setSaved(cat.id);
    setTimeout(() => setSaved(null), 2000);
    setSaving(null);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={24} className="animate-spin text-violet-500" />
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 shadow-sm">
        <p className="text-4xl mb-3">🗂️</p>
        <p className="font-semibold text-gray-700 mb-1">No categories yet</p>
        <p className="text-sm text-gray-400">Create categories in your POS — they'll appear here to manage storefront visibility.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-violet-50 rounded-2xl p-4 border border-violet-100">
        <p className="text-sm text-violet-800 font-medium">💡 Categories are managed in your POS.</p>
        <p className="text-xs text-violet-600 mt-1">Here you control which categories appear on your storefront, their order, images, and descriptions.</p>
      </div>

      {categories.map(cat => (
        <div key={cat.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center gap-4">
            {/* Preview image */}
            <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 flex items-center justify-center text-2xl"
              style={{ backgroundColor: "#f3f4f6" }}>
              {cat.image_url
                ? <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" />
                : "🏷️"}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <h3 className="font-bold text-gray-900 text-sm">{cat.name}</h3>
                {!cat.is_active && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 font-semibold">Inactive in POS</span>
                )}
              </div>
              <p className="text-xs text-gray-400 font-mono">/{cat.slug}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-gray-500">{cat.show_on_storefront ? "Visible" : "Hidden"}</span>
              <Toggle value={cat.show_on_storefront ?? false} onChange={v => updateLocal(cat.id, "show_on_storefront", v)} />
            </div>
          </div>

          {/* Editable fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Image URL" hint="Shown in storefront category grid.">
              <div className="flex gap-2">
                <input
                  value={cat.image_url ?? ""}
                  onChange={e => updateLocal(cat.id, "image_url", e.target.value)}
                  placeholder="https://…"
                  className={INPUT}
                />
                <Image size={15} className="shrink-0 self-center text-gray-400" />
              </div>
            </Field>
            <Field label="Sort Order" hint="Lower number = shown first.">
              <input
                type="number"
                value={cat.sort_order ?? 0}
                onChange={e => updateLocal(cat.id, "sort_order", e.target.value)}
                className={INPUT}
                min={0}
              />
            </Field>
          </div>
          <Field label="Storefront Description" hint="Optional short description shown on the category page.">
            <textarea
              value={cat.description ?? ""}
              onChange={e => updateLocal(cat.id, "description", e.target.value)}
              rows={2}
              placeholder="e.g. Fresh organic produce sourced daily…"
              className={TEXTAREA}
            />
          </Field>

          <div className="flex items-center gap-3">
            <button
              onClick={() => saveCategory(cat)}
              disabled={saving === cat.id}
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white font-semibold text-xs rounded-xl hover:bg-violet-700 disabled:opacity-50 transition-colors">
              {saving === cat.id ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
              {saving === cat.id ? "Saving…" : "Save"}
            </button>
            {saved === cat.id && (
              <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                <Check size={12} /> Saved!
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────
export default function StorefrontAdminClient({ shop: initialShop, initialTab="overview", categories=[], enquiries = [], storefrontOrders, recentOrders, productCount }) {
  const [tab, setTab] = useState(initialTab);
  const [shop, setShop] = useState(initialShop);

  const handleUpdate = (updates) => setShop(prev => ({ ...prev, ...updates }));

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Storefront</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage your online store appearance and content</p>
        </div>
        {shop?.slug && (
          <a href={`/store/${shop.slug}`} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
            <ExternalLink size={14} /> Visit Store
          </a>
        )}
      </div>

      {tab==='overview'&&<div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-950 p-5 text-white">
       <div><p className="text-xs text-sky-300">Current storefront</p><h2 className="font-semibold text-lg">{shop.storefront_theme==='newline'?(editions.find(t=>t.id===shop.theme_settings?.newline?.edition)?.name??'PC Mart'):THEMES.find(t=>t.id===shop.storefront_theme)?.name??'Classic'}</h2></div>
       <div className="flex gap-3"><button onClick={()=>setTab('design')} className="rounded-lg bg-white/10 px-3 py-2 text-sm">Choose theme</button><button onClick={()=>setTab('content')} className="rounded-lg bg-sky-300 text-slate-950 px-3 py-2 text-sm font-semibold">Customize</button></div>
      </div>}
      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-gray-100 rounded-xl w-fit">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === t.id ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (shop.storefront_theme==="newline" || enquiries.length>0 || storefrontOrders.some(o=>o.newline_key)) && <OnlineInbox orders={storefrontOrders.filter(o=>o.newline_key)} enquiries={enquiries} shop={shop}/>}
      {tab === "overview"   && <OverviewTab    shop={shop} storefrontOrders={storefrontOrders} recentOrders={recentOrders} productCount={productCount} />}
      {tab === "design"     && <DesignTab customize={()=>setTab("content")} shop={shop} onUpdate={handleUpdate} />}
      {tab === "content"    && <ContentTab categories={categories} shop={shop} onUpdate={handleUpdate} />}
      {tab === "categories" && <CategoriesTab shop={shop} />}
      {tab === "settings"   && <SettingsTab   shop={shop} onUpdate={handleUpdate} />}
    </div>
  );
}
