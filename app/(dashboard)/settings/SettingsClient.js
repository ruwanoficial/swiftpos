"use client";
import ShopGuide from "@/components/dashboard/ShopGuide";
import {logoStyle,logoWidth} from "@/lib/utils/print-logo.mjs";
import { Store as UiStore, Receipt as UiReceipt, ChartColumn as UiChartColumn, Globe as UiGlobe, CreditCard as UiCreditCard, Package as UiPackage, ShoppingCart as UiShoppingCart, CircleCheck as UiCircleCheck, Settings as UiSettings, Info as UiInfo, AlarmClock as UiAlarmClock } from "lucide-react";

import DomainPanel from "@/components/DomainPanel";
import { MessageCircle,Phone,Keyboard, ArrowLeft,ExternalLink,Image as ImageIcon,LayoutGrid,Paintbrush,PanelsTopLeft,Search,Tags } from "lucide-react";
import { CategoriesTab } from "../storefront-admin/StorefrontAdminClient";
import {capture,openTheme,publishLibrary,sharedChanged} from "@/components/storefront/newline/themeLibrary.mjs"
import {designId} from "@/components/storefront/newline/designs.mjs"
import CategorySetup,{createStarters} from "./CategorySetup"
import ThemePreview from "@/components/storefront/newline/ThemePreview"
import "./studio.css"
import AtelierEditor from "@/components/storefront/newline/AtelierEditor";
import { Editor } from "@/components/storefront/newline/Editor";

import Transfers from "@/components/billing/Transfers";
import { PLAN_LIMITS, TRIAL_DAYS } from "@/lib/billing-plans.mjs";
import { useState, useRef,useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const TABS = [
  { id: "pos", label: "POS", icon: <Keyboard size="1em"/> },
  { id: "store", label: "Store", icon: <UiStore aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> },
  { id: "receipt", label: "Receipt", icon: <UiReceipt aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> },
  { id: "tax", label: "Tax", icon: <UiChartColumn aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> },
  { id: "storefront", label: "Storefront", icon: <UiGlobe aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> },
  { id: "payhere", label: "PayHere", icon: <UiCreditCard aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> },
  { id: "billing", label: "Billing", icon: <UiPackage aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> },
];

import FreshEditor from "@/components/storefront/newline/FreshEditor";
import SignalEditor from "@/components/storefront/newline/SignalEditor";
import CareEditor from "@/components/storefront/newline/CareEditor";
function themeArt(id){return "/themes/"+id+"/"+({atelier:"cover",freshmart:"market",carepoint:"counter"}[id]||"hero")+".webp"}
const STOREFRONT_THEMES = [
  {id:"torque",name:"Torque",desc:"Automotive spare parts and accessories"},
  {id:"soma",name:"Soma",desc:"Wellness, cosmetics and Ayurveda"},
  {id:"signal",name:"Signal",desc:"Mobile phones, wearables and accessories"},
  {id:"carepoint",name:"CarePoint",desc:"Pharmacy, personal care and in-store enquiries"},
  {id:"freshmart",name:"FreshMart",desc:"Groceries, shopping lists and optional store pickup"},
  {id:"atelier",name:"Atelier",desc:"Fashion, footwear and accessories"},
  {id:"newline",name:"PC Mart",desc:"Electronics, repairs and business quotes"},
];

const DEFAULT_POS_SETTINGS = {
  search_key: "F1",
  camera_key: "F3",
  discount_key: "F4",
  hold_key: "F6",
  recall_key: "F7",
  payment_cash_key: "F8",
  payment_card_key: "F9",
  payment_checkout_key: "F10",
  help_key: "F12",
  category_keys_enabled: true,
  barcode_enter_add: true,
  keep_search_focused: true,
};

import { PLATFORM_HOST, normalizeDomainInput, domainError, domainPatch } from "@/lib/utils/domains.mjs";

const PALETTE_PRESETS = [
  { name: "Violet",  primary: "#7C3AED", accent: "#A855F7" },
  { name: "Indigo",  primary: "#4338CA", accent: "#6366F1" },
  { name: "Rose",    primary: "#BE123C", accent: "#F43F5E" },
  { name: "Amber",   primary: "#B45309", accent: "#F59E0B" },
  { name: "Teal",    primary: "#0F766E", accent: "#14B8A6" },
  { name: "Sky",     primary: "#0369A1", accent: "#0EA5E9" },
  { name: "Green",   primary: "#15803D", accent: "#22C55E" },
  { name: "Slate",   primary: "#334155", accent: "#64748B" },
];

export default function SettingsClient({ categories, shop:initialShop, initialTab="store", subscription }) {
  const [shop,setShop]=useState(initialShop);
  const [tab, setTab] = useState(initialTab);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your shop, storefront, and billing.</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 rounded-xl mb-6 w-fit bg-gray-100 dark:bg-white/5">
        {TABS.map((t) => (
          <button key={t.id} data-guide-tab={t.id} aria-pressed={tab===t.id} onClick={() => {if(tab!==t.id&&document.querySelector("#store-design[data-dirty=true]")&&!confirm("Leave Storefront and discard unsaved changes?"))return;setTab(t.id)}}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === t.id
                ? "bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white"
            }`}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {tab === "store" && <StoreTab shop={shop} onSaved={payload=>setShop(prev=>({...prev,...payload}))} />}
      {tab === "pos" && <PosTab shop={shop} onSaved={pos_settings=>setShop(prev=>({...prev,pos_settings}))} />}
      {tab === "receipt" && <ReceiptTab shop={shop} onSaved={payload=>setShop(prev=>({...prev,...payload}))} />}
      {tab === "tax" && <TaxTab shop={shop} />}
      {tab === "storefront" && <><StorefrontTab categories={categories} shop={shop} onSaved={payload=>setShop(prev=>({...prev,...payload}))} /></>}
      {tab === "payhere" && <PayHereTab shop={shop} />}
      {tab === "billing" && <BillingTab subscription={subscription} shop={shop} />}
    </div>
  );
}

/* ─────────────────────────────────────────────────────── STORE TAB ─── */

function StoreTab({ shop, onSaved }) {
  const [form, setForm] = useState({
    name: shop.name ?? "",
    email: shop.email ?? "",
    phone: shop.phone ?? "",
    address_line1: shop.address_line1 ?? "",
    city: shop.city ?? "",
    country: shop.country ?? "Sri Lanka",
    currency: shop.currency ?? "LKR",
    tax_name: shop.tax_name ?? "VAT",
    tax_rate: shop.tax_rate ?? 0,
    receipt_header: shop.receipt_header ?? "",
    receipt_footer: shop.receipt_footer ?? "Thank you for shopping with us!",
    receipt_show_logo: shop.receipt_show_logo ?? true,
    receipt_show_tax: shop.receipt_show_tax ?? true,
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  function update(key, val) { setForm((f) => ({ ...f, [key]: val })); }

  async function handleSave(e) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("shops").update(form).eq("id", shop.id).select("id").single();
    setLoading(false);
    if(error){alert(error.message);return;}
    onSaved(form);
    if (!error) { setSaved(true); setTimeout(() => setSaved(false), 3000); }
  }

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-5">
      <SettingsCard title="Business Information" description="Your shop's public-facing details.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Shop Name" required value={form.name} onChange={(v) => update("name", v)} />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Storefront URL</label>
            <div className="flex items-center h-10 px-3 rounded-lg text-sm bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-white/10 select-all">
              /store/{shop.slug}
            </div>
          </div>
          <Field label="Email" type="email" value={form.email} onChange={(v) => update("email", v)} placeholder="hello@yourshop.com" />
          <Field label="Phone" type="tel" value={form.phone} onChange={(v) => update("phone", v)} placeholder="+94 77 000 0000" />
          <Field label="Address" value={form.address_line1} onChange={(v) => update("address_line1", v)} placeholder="123 Main Street" className="sm:col-span-2" />
          <Field label="City" value={form.city} onChange={(v) => update("city", v)} placeholder="Colombo" />
          <Field label="Country" value={form.country} onChange={(v) => update("country", v)} />
        </div>
      </SettingsCard>

      <SettingsCard title="Tax & Currency" description="Applied to all invoices and POS transactions.">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Currency" value={form.currency} onChange={(v) => update("currency", v)} placeholder="LKR" />
          <Field label="Tax Label" value={form.tax_name} onChange={(v) => update("tax_name", v)} placeholder="VAT" />
          <Field label="Tax Rate (%)" type="number" step="0.01" value={form.tax_rate} onChange={(v) => update("tax_rate", v)} placeholder="0" />
        </div>
      </SettingsCard>

      <SettingsCard title="Receipt Customization" description="Printed at the top and bottom of every POS receipt and invoice.">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={form.receipt_show_logo} onChange={(e) => update("receipt_show_logo", e.target.checked)}
                className="w-4 h-4 accent-violet-600 cursor-pointer" />
              <span className="text-sm text-gray-700 dark:text-gray-300">Show logo on receipt</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={form.receipt_show_tax} onChange={(e) => update("receipt_show_tax", e.target.checked)}
                className="w-4 h-4 accent-violet-600 cursor-pointer" />
              <span className="text-sm text-gray-700 dark:text-gray-300">Show tax breakdown</span>
            </label>
          </div>
          <Field label="Receipt Header" value={form.receipt_header} onChange={(v) => update("receipt_header", v)}
            placeholder="Welcome to My Shop! Hotline: 077 000 0000" />
          <Field label="Receipt Footer" value={form.receipt_footer} onChange={(v) => update("receipt_footer", v)}
            placeholder="Thank you for shopping with us!" />
          {/* Mini preview */}
          <div className="rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/3 p-4">
            <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3 text-center">Receipt Preview</p>
            <div className="max-w-[240px] mx-auto border border-dashed border-gray-300 dark:border-white/10 rounded-lg p-3 font-mono text-[10px] text-gray-700 dark:text-gray-300 space-y-1 text-center">
              {form.receipt_show_logo && shop.logo_url && <img src={shop.logo_url} alt="Shop logo" className="mx-auto mb-2" style={logoStyle(shop.pos_settings,true)}/>}
              <p className="font-bold text-sm">{form.name || "Your Shop Name"}</p>
              {form.receipt_header && <p className="text-gray-500 dark:text-gray-400">{form.receipt_header}</p>}
              <div className="border-t border-dashed border-gray-300 dark:border-white/10 my-2 pt-2 text-left space-y-0.5">
                <div className="flex justify-between"><span>Product × 2</span><span>Rs. 500</span></div>
                <div className="flex justify-between"><span>Subtotal</span><span>Rs. 500</span></div>
                {form.receipt_show_tax && <div className="flex justify-between text-gray-400"><span>{form.tax_name || "VAT"} {form.tax_rate || 0}%</span><span>Rs. {Math.round(500 * (form.tax_rate || 0) / 100)}</span></div>}
                <div className="flex justify-between font-bold border-t border-dashed border-gray-300 dark:border-white/10 pt-1 mt-1"><span>TOTAL</span><span>Rs. {Math.round(500 * (1 + (form.tax_rate || 0) / 100))}</span></div>
              </div>
              {form.receipt_footer && <p className="text-gray-500 dark:text-gray-400 border-t border-dashed border-gray-300 dark:border-white/10 pt-2 mt-2">{form.receipt_footer}</p>}
            </div>
          </div>
        </div>
      </SettingsCard>

      <SaveBar loading={loading} saved={saved} />
    </form>
  );
}

/* ─────────────────────────────────────────────────────── RECEIPT TAB ─── */

function PosTab({ shop, onSaved }) {
  const [form, setForm] = useState({ ...DEFAULT_POS_SETTINGS, ...(shop.pos_settings ?? {}) });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  async function handleSave(e) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("shops").update({ pos_settings: form }).eq("id", shop.id);
    setLoading(false);
    if (!error) {
      onSaved(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  }

  const keyFields = [
    ["search_key", "Search products"],
    ["camera_key", "Camera scanner"],
    ["discount_key", "Discount"],
    ["hold_key", "Hold sale"],
    ["recall_key", "Recall sale"],
    ["payment_cash_key", "Cash payment"],
    ["payment_card_key", "Card payment"],
    ["payment_checkout_key", "Open payment"],
    ["help_key", "Shortcut help"],
  ];

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-5">
      <SettingsCard title="Cashier Keyboard Workflow" description="Aronium-style shortcuts for fast counter sales. These apply to this shop's POS screen.">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {keyFields.map(([key, label]) => (
            <Field key={key} label={label} value={form[key]} onChange={(v) => set(key, v.toUpperCase())} placeholder="F8" />
          ))}
        </div>
      </SettingsCard>

      <SettingsCard title="POS Behavior" description="Defaults for barcode scanners and category navigation.">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">Number keys switch categories</p>
              <p className="text-xs text-gray-400">1 selects All, 2-9 select the visible category tabs.</p>
            </div>
            <Toggle checked={form.category_keys_enabled} onChange={(v) => set("category_keys_enabled", v)} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">Enter adds exact barcode/SKU match</p>
              <p className="text-xs text-gray-400">Useful when a USB barcode scanner types into search and presses Enter.</p>
            </div>
            <Toggle checked={form.barcode_enter_add} onChange={(v) => set("barcode_enter_add", v)} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">Keep search focused on POS open</p>
              <p className="text-xs text-gray-400">Cashiers can scan immediately after opening the terminal.</p>
            </div>
            <Toggle checked={form.keep_search_focused} onChange={(v) => set("keep_search_focused", v)} />
          </div>
        </div>
      </SettingsCard>

      <SettingsCard title="Shortcut Reference" description="The same guide appears inside the POS with the help key.">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          {[
            ["F2 / arrows", "Select cart line"],
            ["+ / -", "Change quantity"],
            ["Delete", "Remove line"],
            ["Ctrl+N", "New sale"],
            ["Ctrl+L", "Clear cart"],
            ["Enter", "Add exact scan"],
            ["Esc", "Close modal"],
            ["1-9", "Categories"],
          ].map(([key, label]) => (
            <div key={key} className="rounded-xl border border-gray-200 dark:border-white/10 p-3">
              <kbd className="font-mono font-bold text-gray-900 dark:text-white">{key}</kbd>
              <p className="text-gray-500 dark:text-gray-400 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </SettingsCard>

      <SaveBar loading={loading} saved={saved} />
    </form>
  );
}

function ReceiptTab({ shop, onSaved }) {
  const [form, setForm] = useState({
    pos_settings: shop.pos_settings ?? {},
    receipt_header: shop?.receipt_header ?? "",
    receipt_footer: shop?.receipt_footer ?? "Thank you for shopping with us!",
    receipt_show_logo: shop?.receipt_show_logo ?? true,
    receipt_show_tax: shop?.receipt_show_tax ?? true,
    receipt_show_cashier: shop?.receipt_show_cashier ?? true,
    receipt_show_order_number: shop?.receipt_show_order_number ?? true,
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleSave(e) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("shops").update(form).eq("id", shop.id).select("id").single();
    setLoading(false);
    if(error){alert(error.message);return;}
    onSaved(form);
    setSaved(true); setTimeout(() => setSaved(false), 3000);
  }

  const previewLines = [
    shop.name || "Your Shop",
    shop?.address_line1 ? shop.address_line1 : null,
    shop?.phone ? `Tel: ${shop.phone}` : null,
    "─────────────────────",
    "Order: #ORD-001234",
    "Cashier: John",
    "Date: " + new Date().toLocaleString("en-LK"),
    "─────────────────────",
    "2x  T-Shirt (Blue)    Rs. 1,800",
    "1x  Cap               Rs. 850",
    "─────────────────────",
    "Subtotal:         Rs. 2,650",
    form.receipt_show_tax ? "VAT (8%):           Rs. 212" : null,
    "TOTAL:            Rs. 2,862",
    "─────────────────────",
    form.receipt_header || null,
    form.receipt_footer || "Thank you for shopping with us!",
  ].filter(Boolean);

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Settings */}
        <div className="space-y-5">
          <SettingsCard title="Print logo size" description="Choose the width on paper. Both previews preserve your logo’s proportions.">
            <div className="space-y-5">
              {["receipt","invoice"].map(type=>{
                const receipt=type==="receipt"
                const width=logoWidth(form.pos_settings,receipt)
                const label=receipt?"Receipt logo":"Invoice logo"
                const resize=value=>{setSaved(false);set("pos_settings",{...form.pos_settings,[type+"_logo_mm"]:value})}
                return <div key={type}>
                  <label className="block text-sm font-medium">
                    <span className="flex justify-between">{label}<span className="tabular-nums">{width} mm</span></span>
                    <input aria-label={label+" width"} type="range" min={8} max={40} step={1} value={width} aria-valuetext={width+" millimetres"} onChange={e=>resize(Number(e.target.value))} className="w-full accent-violet-600 h-8 cursor-pointer"/>
                  </label>
                  <div className="flex items-center justify-between text-xs text-gray-500"><span>8 mm</span><button type="button" className="font-medium text-violet-600 dark:text-violet-300" onClick={()=>resize(logoWidth(null,receipt))}>Reset to {logoWidth(null,receipt)} mm</button><span>40 mm</span></div>
                </div>
              })}
              {!shop.logo_url&&<p className="text-sm">Upload a shop logo under Storefront → Content to see the previews.</p>}
              {!form.receipt_show_logo&&<p className="text-sm">Turn on Show Logo below to include the logo on receipts.</p>}
              {shop.logo_url&&<div className="rounded-xl border border-gray-200 bg-white p-4 text-gray-900">
                <p className="text-xs mb-4 text-gray-500">Invoice preview</p>
                <img alt="Invoice logo preview" src={shop.logo_url} style={logoStyle(form.pos_settings)}/>
                <p className="mt-2 font-bold">{shop.name}</p>
              </div>}
            </div>
          </SettingsCard>
          <SettingsCard title="Receipt Content" description="What appears on printed receipts.">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Header Message</label>
                <input value={form.receipt_header} onChange={e => set("receipt_header", e.target.value)} placeholder="e.g. Your go-to shop for everything"
                  className="w-full h-10 px-3 rounded-xl text-sm border bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Footer Message</label>
                <textarea value={form.receipt_footer} onChange={e => set("receipt_footer", e.target.value)} rows={2}
                  className="w-full px-3 py-2 rounded-xl text-sm border bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none" />
              </div>
            </div>
          </SettingsCard>

          <SettingsCard title="Receipt Options" description="Toggle what shows on the receipt.">
            <div className="space-y-3">
              {[
                { key: "receipt_show_logo", label: "Show Logo", desc: "Print shop logo at the top" },
                { key: "receipt_show_tax", label: "Show Tax Breakdown", desc: "Display tax amount separately" },
                { key: "receipt_show_cashier", label: "Show Cashier Name", desc: "Print who processed the sale" },
                { key: "receipt_show_order_number", label: "Show Order Number", desc: "Print the order reference number" },
              ].map(opt => (
                <div key={opt.key} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{opt.label}</p>
                    <p className="text-xs text-gray-400">{opt.desc}</p>
                  </div>
                  <Toggle checked={form[opt.key]} onChange={v => set(opt.key, v)} />
                </div>
              ))}
            </div>
          </SettingsCard>
        </div>

        {/* Preview */}
        <div>
          <SettingsCard title="Receipt Preview" description="Live preview of your thermal receipt.">
            <div className="bg-white dark:bg-gray-900 border border-dashed border-gray-200 dark:border-white/10 rounded-xl p-4 font-mono text-xs text-center leading-relaxed text-gray-700 dark:text-gray-300 max-w-xs mx-auto">
              {form.receipt_show_logo && shop.logo_url && <img src={shop.logo_url} alt="Shop logo" className="mx-auto mb-2" style={logoStyle(form.pos_settings,true)}/>}
              {previewLines.map((line, i) => (
                <p key={i} className={line.startsWith("─") ? "text-gray-300 dark:text-gray-600" : line.startsWith("TOTAL") ? "font-bold text-base text-gray-900 dark:text-white my-1" : ""}>{line}</p>
              ))}
            </div>
          </SettingsCard>
        </div>
      </div>
      <SaveBar loading={loading} saved={saved} />
    </form>
  );
}

/* ──────────────────────────────────────────────────────────── TAX TAB ─── */

function TaxTab({ shop }) {
  const [form, setForm] = useState({
    tax_name: shop?.tax_name ?? "VAT",
    tax_rate: shop?.tax_rate ?? 0,
    tax_number: shop?.tax_number ?? "",
    tax_inclusive: shop?.tax_inclusive ?? false,
    enable_nbt: shop?.enable_nbt ?? false,
    nbt_rate: shop?.nbt_rate ?? 2,
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleSave(e) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    await supabase.from("shops").update(form).eq("id", shop.id);
    setLoading(false);
    setSaved(true); setTimeout(() => setSaved(false), 3000);
  }

  const exampleTotal = 10000;
  const taxAmt = form.tax_inclusive
    ? exampleTotal - exampleTotal / (1 + form.tax_rate / 100)
    : exampleTotal * (form.tax_rate / 100);
  const nbtAmt = form.enable_nbt ? exampleTotal * (form.nbt_rate / 100) : 0;
  const grandTotal = form.tax_inclusive ? exampleTotal + nbtAmt : exampleTotal + taxAmt + nbtAmt;

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-5">
      <SettingsCard title="Tax Configuration" description="Set up how tax is calculated on sales.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Tax Name" value={form.tax_name} onChange={v => set("tax_name", v)} placeholder="VAT, GST, NBT…" />
          <Field label="Tax Rate (%)" type="number" step="0.01" value={form.tax_rate} onChange={v => set("tax_rate", parseFloat(v) || 0)} />
          <Field label="Tax Registration Number" value={form.tax_number} onChange={v => set("tax_number", v)} placeholder="VAT reg. no." className="sm:col-span-2" />
        </div>
        <div className="mt-4 space-y-3 pt-4 border-t border-gray-100 dark:border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">Tax Inclusive Pricing</p>
              <p className="text-xs text-gray-400">Product prices already include tax (tax extracted, not added)</p>
            </div>
            <Toggle checked={form.tax_inclusive} onChange={v => set("tax_inclusive", v)} />
          </div>
        </div>
      </SettingsCard>

      <SettingsCard title="Nation Building Tax (NBT)" description="Sri Lanka-specific additional tax.">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">Enable NBT</p>
            <p className="text-xs text-gray-400">Add NBT on top of the main tax rate</p>
          </div>
          <Toggle checked={form.enable_nbt} onChange={v => set("enable_nbt", v)} />
        </div>
        {form.enable_nbt && (
          <Field label="NBT Rate (%)" type="number" step="0.01" value={form.nbt_rate} onChange={v => set("nbt_rate", parseFloat(v) || 0)} />
        )}
      </SettingsCard>

      {/* Live example */}
      <SettingsCard title="Tax Calculation Preview" description="How a Rs. 10,000 sale would be taxed.">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>Sale Amount</span><span>Rs. 10,000.00</span>
          </div>
          {parseFloat(form.tax_rate) > 0 && (
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>{form.tax_name} ({form.tax_rate}%) {form.tax_inclusive ? "— inclusive" : ""}</span>
              <span>{form.tax_inclusive ? "−" : "+"} Rs. {taxAmt.toFixed(2)}</span>
            </div>
          )}
          {form.enable_nbt && parseFloat(form.nbt_rate) > 0 && (
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>NBT ({form.nbt_rate}%)</span><span>+ Rs. {nbtAmt.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-gray-900 dark:text-white border-t border-gray-100 dark:border-white/10 pt-2 mt-2">
            <span>Customer Pays</span>
            <span>Rs. {grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </SettingsCard>

      <SaveBar loading={loading} saved={saved} />
    </form>
  );
}

/* ─────────────────────────────────────────────────── STOREFRONT TAB ─── */

function StorefrontTab({ categories:initialCategories, shop,onSaved }) {
  const [categories,setCategories]=useState(initialCategories)
  const [categoryPlan,setCategoryPlan]=useState(null)
  const [categoryVersion,setCategoryVersion]=useState(0)
  const [studio,setStudio]=useState(false)
  const [viewing,setViewing]=useState(false)
  const currentThemeSettings = shop.theme_settings ?? {};
  const [form, setForm] = useState({
    seo_title:shop.seo_title??"",
    seo_description:shop.seo_description??"",
    storefront_allow_orders:shop.storefront_allow_orders??false,
    storefront_show_prices:shop.storefront_show_prices??true,
    storefront_delivery_fee:shop.storefront_delivery_fee??0,
    storefront_min_order:shop.storefront_min_order??0,
    storefront_enabled: shop.storefront_enabled ?? false,
    storefront_theme: shop.storefront_theme ?? "newline",
    storefront_tagline: shop.storefront_tagline ?? "",
    description: shop.description ?? "",
    storefront_announcement: shop.storefront_announcement ?? "",
    logo_url: shop.logo_url ?? "",
    whatsapp: shop.whatsapp ?? "",
    social_instagram: shop.social_instagram ?? "",
    social_facebook: shop.social_facebook ?? "",
    social_tiktok: shop.social_tiktok ?? "",
    social_youtube: shop.social_youtube ?? "",
    storefront_primary_color: shop.storefront_primary_color ?? "#7C3AED",
    storefront_accent_color: shop.storefront_accent_color ?? "#A855F7",
    storefront_custom_domain: shop.storefront_custom_domain ?? "",
    pos_custom_domain: shop.pos_custom_domain ?? "",
    theme_settings: {
      ...currentThemeSettings,
      newline: {...currentThemeSettings.newline,prepay:true},
      hero: {
        heading: currentThemeSettings.hero?.heading ?? shop.name ?? "",
        subheading: currentThemeSettings.hero?.subheading ?? shop.description ?? "",
        cta_label: currentThemeSettings.hero?.cta_label ?? "Shop All Products",
        bg_image_url: currentThemeSettings.hero?.bg_image_url ?? "",
      },
      about: {
        enabled: currentThemeSettings.about?.enabled ?? true,
        highlights: currentThemeSettings.about?.highlights??"",
        showHighlights: currentThemeSettings.about?.showHighlights??true,
        title: currentThemeSettings.about?.title ?? "About Us",
        body: currentThemeSettings.about?.body ?? shop.description ?? "",
        image_url: currentThemeSettings.about?.image_url ?? "",
      },
      contact: {
        image_url: currentThemeSettings.contact?.image_url??"",
        title: currentThemeSettings.contact?.title ?? "",
        intro: currentThemeSettings.contact?.intro ?? "",
        enabled: currentThemeSettings.contact?.enabled ?? true,
        phone: currentThemeSettings.contact?.phone ?? shop.phone ?? "",
        email: currentThemeSettings.contact?.email ?? shop.email ?? "",
        address: currentThemeSettings.contact?.address ?? shop.address_line1 ?? "",
        map_query: currentThemeSettings.contact?.map_query ?? "",
        maps_url: currentThemeSettings.contact?.maps_url ?? "",
        hours: currentThemeSettings.contact?.hours ?? "",
      },
      sections: {
        show_featured: currentThemeSettings.sections?.show_featured ?? true,
        show_categories: currentThemeSettings.sections?.show_categories ?? true,
        show_new_arrivals: currentThemeSettings.sections?.show_new_arrivals ?? true,
      },
    },
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  function update(key, val) { setForm((f) => ({ ...f, [key]: val })); }
  function updateTheme(section, key, val) {
    setForm((f) => ({
      ...f,
      theme_settings: {
        ...f.theme_settings,
        [section]: { ...f.theme_settings[section], [key]: val },
      },
    }));
  }

  function applyPreset(preset) {
    setForm((f) => ({ ...f, storefront_primary_color: preset.primary, storefront_accent_color: preset.accent }));
  }

  const [library,setLibrary]=useState(currentThemeSettings.themeLibrary||{})
  const [demo,setDemo]=useState(null)
  const [workStart,setWorkStart]=useState(null)
  const [editingDraft,setEditingDraft]=useState(false)
  const [notice,setNotice]=useState("")
  const nameOf=id=>STOREFRONT_THEMES.find(t=>t.id===id)?.name||"PC Mart"

  async function persist(changes){
    const db=createClient()
    const previous=shop.theme_settings?.editorVersion
    const theme_settings={...changes.theme_settings,editorVersion:crypto.randomUUID()}
    const query=db.from("shops").update({...changes,theme_settings}).eq("id",shop.id)
    const guard="theme_settings->>editorVersion"
    const {error}=await (previous?query.eq(guard,previous):query.is(guard,null)).select("id").single()
    if(error)throw Error(error.code==="PGRST116"?"This storefront changed in another session. Reload before saving.":error.message)
    return theme_settings
  }

  function leaveEditor(){
    if(loading)return
    if(unsaved&&!confirm("Discard unsaved changes and return to your published settings? Saved drafts will remain available."))return
    resetEditor()
  }
  function resetEditor(){
    setWorkStart(null);setStudio(false);setViewing(false);setSection("themes");setEditingDraft(false)
    setForm(baseline);setCategoryPlan(null);setSaved(false)
  }
  async function saveDraft(){
    if(loading)return
    if(sharedChanged(baseline,form)){
      alert("Drafts store design changes only. Publish or revert edits to shared settings such as domains, contact details, logo, checkout and banking before saving a draft.")
      return
    }
    if(!editingDraft&&library.drafts?.[selected]&&!confirm("Replace the saved "+theme.name+" draft with these edits?"))return
    const next={...library,drafts:{...library.drafts,[selected]:capture(form,categoryPlan)}}
    setLoading(true)
    try{
      const theme_settings=await persist({theme_settings:{...shop.theme_settings,themeLibrary:next}})
      setLibrary(next)
      onSaved({theme_settings})
      resetEditor()
      setNotice(theme.name+" draft saved. Your published storefront is unchanged.")
    }catch(error){alert("Draft was not saved. "+error.message)}
    finally{setLoading(false)}
  }
  async function restorePrevious(){
    const previous=library.previous
    if(!previous||loading)return
    if(!confirm("Restore the previous "+nameOf(previous.id)+" design now? This replaces the published design. Inventory and saved drafts stay in place."))return
    const restored=openTheme(baseline,previous.id,previous)
    await publish(restored,null,false)
  }

  async function handleSave(e) {
    e.preventDefault()
    if(loading)return
    const problem=domainError(form.storefront_custom_domain,form.pos_custom_domain)
    if(problem){navigate("domains");alert(problem);return}
    const change=selected!==liveId
    const message=change?"Replace "+nameOf(liveId)+" with "+theme.name+"?":"Publish changes to "+theme.name+"?"
    if(!confirm(message+" "+(form.storefront_enabled?"Customers will see the published website.":"The website will be disabled.")+(change&&(fresh||care)?" Online checkout will be disabled for this theme.":"")+(editingDraft?" This will publish and clear this saved draft.":"")))return
    if(categoryPlan?.add.length&&!confirm("Also create these categories in the shared POS catalogue?\n\n"+categoryPlan.add.join(", ")+"\n\nCancel to go back without publishing or adding categories."))return
    await publish(form,categoryPlan,editingDraft)
  }
  async function publish(source,plan,consumeDraft){
    setLoading(true)
    const id=designId(source.theme_settings)
    const payload = {
      ...source,
      storefront_custom_domain: normalizeDomainInput(source.storefront_custom_domain) || null,
      pos_custom_domain: normalizeDomainInput(source.pos_custom_domain) || null,
    }
    let created=0
    try{
      if(plan){
        const db=createClient()
        if(plan.add.length){
          const {data,error}=await db.from("shops").select("theme_settings").eq("id",shop.id).single()
          if(error||data?.theme_settings?.editorVersion!==shop.theme_settings?.editorVersion)throw Error("Could not confirm the latest storefront version. Refresh before creating POS categories.")
        }
        const result=await createStarters(db,shop.id,id,plan)
        created=result.created
        setCategories(result.rows.filter(c=>c.is_active))
        setCategoryVersion(v=>v+1)
        payload.theme_settings={...payload.theme_settings,categorySetup:{...payload.theme_settings.categorySetup,[id]:result.hidden}}
      }
      const next=publishLibrary(baseline,payload,library,consumeDraft)
      const {storefront_custom_domain,pos_custom_domain,...settings}=payload
      const changes={...settings,...domainPatch(shop,storefront_custom_domain,pos_custom_domain)}
      payload.theme_settings=await persist({...changes,theme_settings:{...payload.theme_settings,themeLibrary:next}})
      setLibrary(next)
      setWorkStart(null);setEditingDraft(false)
      setCategoryPlan(null)
      onSaved(payload)
      const snapshot={...payload,storefront_custom_domain:payload.storefront_custom_domain||"",pos_custom_domain:payload.pos_custom_domain||""}
      setBaseline(snapshot);setForm(snapshot)
      setNotice(nameOf(id)+" settings published."+(created?" Added "+created+" POS categories.":""))
      setSaved(true)
      setTimeout(()=>setSaved(false),3000)
    }catch(error){alert((created?created+" categories were added to POS. ":"")+"Storefront was not published. "+error.message)}
    finally{setLoading(false)}
  }

  const torque=form.theme_settings.template==="torque";
  const soma=form.theme_settings.template==="soma";
  const signal=form.theme_settings.template==="signal";
  const care=form.theme_settings.template==="carepoint";
  const fresh=form.theme_settings.template==="freshmart";
  const atelier=form.theme_settings.template==="atelier";



  const selected=designId(form.theme_settings)
  const theme=STOREFRONT_THEMES.find(t=>t.id===selected)
  const [section,setSection]=useState("themes")
  const [categoriesOpened,setCategoriesOpened]=useState(false)
  const [baseline,setBaseline]=useState(form)
  const liveId=designId(baseline.theme_settings)
  const [locks,setLocks]=useState({})
  const domainDraft=["storefront_custom_domain","pos_custom_domain"].some(key=>form[key]!==baseline[key])
  const dirty=!!categoryPlan||JSON.stringify(form)!==JSON.stringify(baseline)
  const unsaved=workStart?JSON.stringify([form,categoryPlan])!==workStart:dirty
  const [previewPage,setPreviewPage]=useState("home")
  const formRef=useRef(null)
  const sections=[
    ["themes","Themes",LayoutGrid],
    ["design","Theme content",Paintbrush],
    ["brand","Branding",ImageIcon],
    ["pages","Pages & contact",PanelsTopLeft],
    ["sales",care||fresh?"Catalogue":"Checkout",UiShoppingCart],
    ["search","SEO & sharing",Search],
    ["domains","Domains",UiGlobe],
    ...studio?[]:[["categories","Categories",Tags]]
  ]
  useEffect(()=>{
    if(!unsaved)return
    function guard(e){e.preventDefault();e.returnValue=""}
    window.addEventListener("beforeunload",guard)
    return ()=>window.removeEventListener("beforeunload",guard)
  },[unsaved])
  function navigate(id){
    if(id==="categories")setCategoriesOpened(true)
    setSection(id)
    if(studio){
      if(id==="pages")setPreviewPage(form.theme_settings.about.enabled?"about":"contact");
      setViewing(false)
      if(id==="design"||id==="brand"||id==="themes")setPreviewPage("home")
      formRef.current?.scrollTo(0,0)
    }
  }
  function customize(id,fromDraft=false){
    if(loading)return
    const keep=id===selected&&!fromDraft
    if(!keep&&unsaved&&!confirm("Discard unsaved changes to open "+nameOf(id)+"?"))return
    if(!keep){
      const stored=fromDraft?library.drafts?.[id]:library.published?.[id]
      const initial=openTheme(baseline,id,stored)
      setWorkStart(JSON.stringify([initial,stored?.plan||null]))
      setForm(initial)
      setCategoryPlan(stored?.plan||null)
      setEditingDraft(fromDraft)
    }
    setNotice("");setStudio(true);setViewing(false);setSaved(false)
    setPreviewPage("home");setSection("design");formRef.current?.scrollTo(0,0)
  }
  function previewDesign(id){
    const preview=openTheme(baseline,id,id===liveId?null:library.published?.[id])
    setDemo({...preview,theme_settings:{...preview.theme_settings,[id]:{...preview.theme_settings[id],samples:true}}})
    setPreviewPage("home")
  }
  const setup=<CategorySetup key={selected+categoryVersion} shopId={shop.id} id={selected} name={theme.name} disabled={loading} plan={categoryPlan} setPlan={setCategoryPlan} hidden={form.theme_settings.categorySetup?.[selected]}/>
  const commit=<button className="studio-publish sf-primary" type="submit" form="store-design" disabled={loading}>{loading?"Saving…":saved&&!dirty?"Published":selected!==liveId?"Publish theme":"Publish changes"}</button>
  const status=<span role="status" className="sf-status">{unsaved?"Unsaved changes":editingDraft?"Draft saved":selected!==liveId?"Unpublished":saved?"Changes saved":"Up to date"}</span>
  return (
    <div className={studio?"sf-panel studio-shell"+(viewing?" studio-viewing":""):"sf-panel"}>
    {studio?<div className="studio-controls studio-head">
      <button type="button" disabled={loading} onClick={leaveEditor}><ArrowLeft size={15}/> Settings</button>
      <strong>{theme.name} {editingDraft?"draft":"editor"}</strong>{status}
      <button type="button" className="studio-toggle" onClick={()=>setViewing(!viewing)}>{viewing?"Edit":"Preview"}</button>
      <ShopGuide studio/><button type="button" disabled={loading} onClick={saveDraft}>Save draft</button>{commit}
    </div>:<section className="sf-overview">
      <img src={themeArt(selected)} alt=""/>
      <div><span className="sf-eyebrow">{shop.storefront_enabled?"Live theme":"Published design"}</span>
      <h2>{theme.name}</h2>
      <p>{shop.storefront_enabled?"Website enabled":"Website disabled"} · {shop.name}</p>
      <div className="sf-actions"><button type="button" className="sf-primary" onClick={()=>{if(section==="themes"||section==="categories")customize(selected);else{setViewing(false);setStudio(true);navigate(section);setPreviewPage(section==="pages"?"about":"home")}}}><Paintbrush size={16}/>Customize</button>
      {shop.storefront_enabled&&<a href={"/store/"+shop.slug} target="_blank" rel="noreferrer">View live shop <ExternalLink size={14}/></a>}</div></div>
    </section>}
    {!studio&&notice&&<p role="status" className="my-3 text-sm font-medium">{notice}</p>}
    {demo&&<div className="studio-shell studio-viewing sf-demo" role="dialog" aria-modal="true" aria-label="Theme demo">
     <div className="studio-controls studio-head"><strong>{nameOf(designId(demo.theme_settings))} demo</strong>
      <button type="button" onClick={()=>setDemo(null)}>Close preview</button>
      <button type="button" className="sf-primary" onClick={()=>{setDemo(null);customize(designId(demo.theme_settings))}}>Customize</button>
     </div>
     <ThemePreview demo form={demo} shop={shop} page={previewPage} setPage={setPreviewPage}/>
    </div>}
    <form ref={formRef} id="store-design" data-dirty={unsaved} onSubmit={handleSave} onInvalidCapture={e=>{const key=e.target.closest("[data-section]")?.dataset.section;if(key){navigate(key);requestAnimationFrame(()=>e.target.focus())}}} className="flex flex-col gap-4" onChange={()=>setSaved(false)}>
    <div className="sf-navigation">
    {studio?<select aria-label="Editor section" value={section} onChange={e=>navigate(e.target.value)}>{sections.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>:
    <nav aria-label="Storefront sections">{sections.map(([id,label,Icon])=><button type="button" key={id} data-destination={id} aria-pressed={section===id} onClick={()=>navigate(id)}><Icon size={16}/>{label}</button>)}</nav>}
    </div>
    <div className="sf-section" data-section="themes" hidden={section!=="themes"}>
      <div className="sf-visibility">
        <div><h2>Enable storefront</h2><a href={"/store/"+shop.slug} target="_blank" rel="noreferrer">/store/{shop.slug} <ExternalLink size={13}/></a></div>
        <Toggle label="Enable storefront" checked={form.storefront_enabled} onChange={v=>update("storefront_enabled",v)}/>
      </div>
      <section className="sf-library"><h2>Theme library</h2>
        <p>Preview with sample categories or customize a design. Saving a draft leaves your published site unchanged. Domains, banking and shop identity are shared.</p>
        {library.previous&&<div className="sf-restore"><span>Previous design · <strong>{nameOf(library.previous.id)}</strong></span>
         <button type="button" disabled={dirty||loading} onClick={restorePrevious}>Restore previous design</button></div>}
        <div className="sf-grid">
        {STOREFRONT_THEMES.map(t=><article key={t.id} className="sf-theme" data-live={liveId===t.id}>
        <button className="sf-cover" type="button" aria-label={"Preview "+t.name} onClick={()=>previewDesign(t.id)}>
        <img alt="" src={themeArt(t.id)}/>
        {liveId===t.id&&<span className="sf-badge"><UiCircleCheck size={13}/>{shop.storefront_enabled?"Live":"Published"}</span>}
        </button>
        <span className="sf-card-name">{t.name}{library.drafts?.[t.id]&&<small>Draft saved</small>}</span>
        <span className="sf-card-desc">{t.desc}</span>
        <div className="sf-theme-actions">
          <button type="button" disabled={loading} onClick={()=>previewDesign(t.id)}>Preview</button>
          <button type="button" disabled={loading} onClick={()=>customize(t.id)}>Customize</button>
          {library.drafts?.[t.id]&&<button type="button" disabled={loading} onClick={()=>customize(t.id,true)}>Resume draft</button>}
        </div>
        </article>)}
        </div>
      </section>
    </div>
<div className="sf-section" data-section="design" hidden={section!=="design"}>
      {section==="design"&&setup}
      {form.storefront_theme==="newline"&&<>
        {torque?<SettingsCard title="Torque design" description="Spare parts and vehicle search"><SignalEditor torque categories={categories} value={form.theme_settings.torque} change={(k,v)=>updateTheme("torque",k,v)} shopId={shop.id}/></SettingsCard>:soma?<SettingsCard title="Soma design" description="Beauty, botanical care and wellness"><SignalEditor soma categories={categories} value={form.theme_settings.soma} change={(k,v)=>updateTheme("soma",k,v)} shopId={shop.id}/></SettingsCard>:signal?<SettingsCard title="Signal design" description="Mobile shop and comparison tools"><SignalEditor categories={categories} value={form.theme_settings.signal} change={(k,v)=>updateTheme("signal",k,v)} shopId={shop.id}/></SettingsCard>:care?<SettingsCard title="CarePoint design" description="In-store catalogue and pharmacy enquiries"><CareEditor categories={categories} value={form.theme_settings.carepoint} change={(k,v)=>updateTheme("carepoint",k,v)} shopId={shop.id}/></SettingsCard>:fresh?<SettingsCard title="FreshMart design" description="In-store shopping and optional collection. No shipping."><FreshEditor categories={categories} value={form.theme_settings.freshmart} change={(k,v)=>updateTheme("freshmart",k,v)} shopId={shop.id}/></SettingsCard>:atelier?<SettingsCard title="Atelier design" description="Upload campaign images up to 2 MB each. Save changes once uploads finish."><AtelierEditor shopId={shop.id} categories={categories} value={form.theme_settings.atelier} change={(k,v)=>updateTheme("atelier",k,v)}/></SettingsCard>:<Editor categories={categories} value={form.theme_settings.newline} change={(k,v)=>updateTheme("newline",k,v)}/>}
      </>}
</div>
<div className="sf-section" data-section="brand" hidden={section!=="brand"}>
      {/* Content */}
      <SettingsCard title="Brand identity" description="Your logo, tagline and announcement.">
        <div className="flex flex-col gap-4">
          <p className="text-xs">Save after uploading. This logo appears on your website, invoices and receipts when Show Logo is enabled for receipts.</p>
          <LogoUpload shopId={shop.id} logoUrl={form.logo_url} onChange={(url) => update("logo_url", url)} />
          <Field label="Tagline" value={form.storefront_tagline} onChange={(v) => update("storefront_tagline", v)} placeholder="Fresh products, delivered fast" />
          {!torque&&!soma&&!signal&&!care&&!fresh&&!atelier&&<><Field label="Hero Heading" value={form.theme_settings.hero.heading} onChange={(v) => updateTheme("hero", "heading", v)} placeholder={shop.name} />
          <Field label="Hero Subheading" value={form.theme_settings.hero.subheading} onChange={(v) => updateTheme("hero","subheading",v)} />
          <Field label="Hero Button Label" value={form.theme_settings.hero.cta_label} onChange={(v) => updateTheme("hero", "cta_label", v)} placeholder="Shop All Products" />
          <Field label="Hero Background Image URL" value={form.theme_settings.hero.bg_image_url} onChange={(v) => updateTheme("hero", "bg_image_url", v)} placeholder="https://..." /></>}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => update("description", e.target.value)}
              rows={3} placeholder="Tell customers what makes your shop special..."
              className="w-full rounded-xl px-3 py-2.5 text-sm border bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none" />
          </div>
          <Field label="Announcement Bar" value={form.storefront_announcement} onChange={(v) => update("storefront_announcement", v)} placeholder="Free delivery on orders above Rs. 2,000!" />
        </div>
      </SettingsCard>

      {!torque&&!soma&&!signal&&!care&&!fresh&&!atelier&&<SettingsCard title="Theme & Colors" description="Pick a palette or set your own brand colors.">
        <div className="flex flex-col gap-5">
          {/* Presets */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">Preset Palettes</p>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {PALETTE_PRESETS.map((preset) => {
                const isActive = form.storefront_primary_color === preset.primary;
                return (
                  <button key={preset.name} type="button" onClick={() => applyPreset(preset)}
                    title={preset.name}
                    className="flex flex-col items-center gap-1.5 group">
                    <div className={`w-full aspect-square rounded-xl transition-all ${isActive ? "ring-2 ring-offset-2 ring-gray-900 dark:ring-white scale-105" : "hover:scale-105"}`}
                      style={{ background: `linear-gradient(135deg, ${preset.primary}, ${preset.accent})` }} />
                    <span className={`text-[10px] font-medium ${isActive ? "text-gray-900 dark:text-white" : "text-gray-400"}`}>
                      {preset.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom pickers */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Primary Color</label>
              <div className="flex items-center gap-2">
                <input type="color" value={form.storefront_primary_color}
                  onChange={(e) => update("storefront_primary_color", e.target.value)}
                  className="w-10 h-10 rounded-lg border border-gray-200 dark:border-white/10 cursor-pointer p-0.5 bg-white dark:bg-white/5" />
                <input type="text" value={form.storefront_primary_color}
                  onChange={(e) => update("storefront_primary_color", e.target.value)}
                  className="flex-1 h-10 px-3 rounded-lg text-sm font-mono border bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Accent Color</label>
              <div className="flex items-center gap-2">
                <input type="color" value={form.storefront_accent_color}
                  onChange={(e) => update("storefront_accent_color", e.target.value)}
                  className="w-10 h-10 rounded-lg border border-gray-200 dark:border-white/10 cursor-pointer p-0.5 bg-white dark:bg-white/5" />
                <input type="text" value={form.storefront_accent_color}
                  onChange={(e) => update("storefront_accent_color", e.target.value)}
                  className="flex-1 h-10 px-3 rounded-lg text-sm font-mono border bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
            </div>
          </div>

        </div>
      </SettingsCard>}

</div>
<div className="sf-section" data-section="pages" hidden={section!=="pages"}>
      <SettingsCard title="Pages & Sections" description="Edit reusable content for homepage, About, and Contact pages.">
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-white/10 p-3">
              <span className="text-sm text-gray-700 dark:text-gray-300">Featured products</span>
              <Toggle checked={form.theme_settings.sections.show_featured} onChange={(v) => updateTheme("sections", "show_featured", v)} />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-white/10 p-3">
              <span className="text-sm text-gray-700 dark:text-gray-300">Categories</span>
              <Toggle checked={form.theme_settings.sections.show_categories} onChange={(v) => updateTheme("sections", "show_categories", v)} />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-white/10 p-3">
              <span className="text-sm text-gray-700 dark:text-gray-300">New arrivals</span>
              <Toggle checked={form.theme_settings.sections.show_new_arrivals} onChange={(v) => updateTheme("sections", "show_new_arrivals", v)} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm text-gray-900 dark:text-white">About page</p>
                <Toggle checked={form.theme_settings.about.enabled} onChange={(v) => updateTheme("about", "enabled", v)} />
              </div>
              <Field label="About Title" value={form.theme_settings.about.title} onChange={(v) => updateTheme("about", "title", v)} />
              <textarea
                value={form.theme_settings.about.body}
                onChange={(e) => updateTheme("about", "body", e.target.value)}
                rows={5}
                placeholder="Tell customers your story..."
                className="w-full rounded-xl px-3 py-2.5 text-sm border bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
              />
              <label className="block text-sm"><input type="checkbox" checked={form.theme_settings.about.showHighlights!==false} onChange={e=>updateTheme("about","showHighlights",e.target.checked)}/> Show About highlights</label>
              <label className="block text-sm">About highlights, one per line (Heading | Description)<textarea className="block w-full p-3 rounded-lg bg-transparent border" rows={4} placeholder="Leave blank to use the theme defaults" value={form.theme_settings.about.highlights||""} onChange={e=>updateTheme("about","highlights",e.target.value)}/></label>
              <Field label="About Image URL" value={form.theme_settings.about.image_url} onChange={(v) => updateTheme("about", "image_url", v)} />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm text-gray-900 dark:text-white">Contact page</p>
                <Toggle checked={form.theme_settings.contact.enabled} onChange={(v) => updateTheme("contact", "enabled", v)} />
              </div>
              <Field label="Contact image URL" value={form.theme_settings.contact.image_url||""} onChange={v=>updateTheme("contact","image_url",v)}/>
              <Field label="Contact page heading" value={form.theme_settings.contact.title||""} onChange={v=>updateTheme("contact","title",v)} placeholder="Get in touch"/>
              <Field label="Contact introduction" value={form.theme_settings.contact.intro||""} onChange={v=>updateTheme("contact","intro",v)} placeholder="Leave blank for the theme introduction"/>
              <Field label="Contact Phone" value={form.theme_settings.contact.phone} onChange={(v) => updateTheme("contact", "phone", v)} />
              <Field label="Contact Email" value={form.theme_settings.contact.email} onChange={(v) => updateTheme("contact", "email", v)} />
              <Field label="Contact Address" value={form.theme_settings.contact.address} onChange={(v) => updateTheme("contact", "address", v)} />
              <Field label="Map location (place and town or coordinates)" value={form.theme_settings.contact.map_query} onChange={(v) => updateTheme("contact", "map_query", v)} />
              <Field label="Google Maps URL" value={form.theme_settings.contact.maps_url} onChange={(v) => updateTheme("contact", "maps_url", v)} />
              <p className="text-sm font-medium">Opening hours</p><textarea aria-label="Opening hours"
                value={form.theme_settings.contact.hours}
                onChange={(e) => updateTheme("contact", "hours", e.target.value)}
                rows={3}
                placeholder={"Mon-Fri: 9am-6pm\nSat: 10am-4pm\nSun: Closed"}
                className="w-full rounded-xl px-3 py-2.5 text-sm border bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
              />
            </div>
          </div>
        </div>
      </SettingsCard>

      {/* Contact */}
      <SettingsCard title="Contact & Social" description="Links shown on your storefront.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="WhatsApp Number" value={form.whatsapp} onChange={(v) => update("whatsapp", v)} placeholder="+94 77 000 0000" />
          <Field label="YouTube" value={form.social_youtube} onChange={(v) => update("social_youtube", v)} placeholder="channel URL or handle" />
          <Field label="Instagram handle" value={form.social_instagram} onChange={(v) => update("social_instagram", v)} placeholder="yourshop" prefix="@" />
          <Field label="Facebook handle" value={form.social_facebook} onChange={(v) => update("social_facebook", v)} placeholder="yourshop" prefix="@" />
          <Field label="TikTok handle" value={form.social_tiktok} onChange={(v) => update("social_tiktok", v)} placeholder="yourshop" prefix="@" />
        </div>
      </SettingsCard>

      {/* Theme */}
</div>
<div className="sf-section" data-section="sales" hidden={section!=="sales"}>
      {form.storefront_theme==="newline" && <>
        {(care||fresh)?<SettingsCard title="Catalogue"><label><input type="checkbox" checked={form.storefront_show_prices} onChange={e=>update("storefront_show_prices",e.target.checked)}/> Show prices {fresh&&"(required for pickup)"}</label></SettingsCard>:<SettingsCard title={torque?"Torque checkout":soma?"Soma checkout":signal?"Signal checkout":atelier?"Atelier checkout":"PC Mart checkout"} description="Customers sign in and transfer the product total before packing. They pay the courier on arrival. Enter the shop account below to accept orders.">
        {["storefront_show_prices","storefront_allow_orders"].map(k=><label key={k} className="flex justify-between py-2">{k==="storefront_show_prices"?"Show prices":"Accept orders"}<input type="checkbox" checked={form[k]} onChange={e=>update(k,e.target.checked)}/></label>)}
        <div className="grid gap-4 sm:grid-cols-2">{Object.entries({bankName:"Bank",branch:"Branch",accountName:"Account holder",accountNumber:"Account number"}).map(([k,label])=><Field key={k} label={label} value={form.theme_settings.newline[k]||""} onChange={v=>updateTheme("newline",k,v)}/>)}</div>
        <Field label="Minimum order" type="number" value={form.storefront_min_order} onChange={v=>update("storefront_min_order",Math.max(0,Number(v)))}/>
        </SettingsCard>}

      </>}
</div>
<div className="sf-section" data-section="search" hidden={section!=="search"}>
      <SettingsCard title="Search & sharing" description="Customize the browser tab, search results and link previews for this shop. Save changes to publish.">
        <div className="grid gap-5">
          <LogoUpload favicon shopId={shop.id} logoUrl={form.theme_settings.seo?.favicon} onChange={v=>updateTheme("seo","favicon",v)}/>
          <Field label="Homepage title" value={form.seo_title} onChange={v=>update("seo_title",v)} placeholder={shop.name}/>
          <label className="grid gap-2 font-medium text-sm">SEO description
            <textarea rows={3} value={form.seo_description} placeholder="Describe what you sell, where you are and what makes your shop different." onChange={e=>update("seo_description",e.target.value)} className="rounded-xl border border-gray-200 dark:border-white/15 bg-transparent p-3"/>
            <span className="text-xs text-slate-500">{form.seo_description.length} characters · Aim for a clear sentence or two.</span>
          </label>
          <div className="rounded-xl border border-gray-200 dark:border-white/10 p-4 break-words">
            <p className="text-xs text-slate-500">Search preview · Search engines may choose different text</p>
            <div className="flex items-center gap-2 text-sm mt-3">{(form.theme_settings.seo?.favicon||form.logo_url)&&<img alt="" className="size-6 object-contain" src={form.theme_settings.seo?.favicon||form.logo_url}/>}{normalizeDomainInput(form.storefront_custom_domain)||PLATFORM_HOST+"/store/"+shop.slug}</div>
            <p className="text-lg text-blue-700 dark:text-blue-300 mt-2">{form.seo_title.trim()||shop.name}</p>
            <p className="text-sm">{form.seo_description.trim()||form.storefront_tagline||form.description||"Shop at "+shop.name}</p>
          </div>
        </div>
      </SettingsCard>
</div>
<div className="sf-section" data-section="domains" hidden={section!=="domains"}>
      {/* Custom domain */}
      <SettingsCard title="Custom Domains" description="Choose your customer website address and an optional staff login address.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label={locks.storefront?"Storefront domain · Locked":"Storefront domain"} disabled={locks.storefront}
            value={form.storefront_custom_domain}
            onChange={(v) => update("storefront_custom_domain", v)}
            placeholder="myshop.lk or www.myshop.lk"
          />
          <Field
            label={locks.pos?"POS/admin domain · Locked":"POS/admin domain"} disabled={locks.pos}
            value={form.pos_custom_domain}
            onChange={(v) => update("pos_custom_domain", v)}
            placeholder="pos.myshop.lk"
          />
        </div>
        <div className="mt-5 rounded-xl border border-violet-200 bg-violet-50 p-5 text-sm text-slate-800 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-slate-200">
          <h3 className="font-semibold">Connect your domain with Ceylonra</h3>
          <ol className="my-4 list-decimal space-y-3 pl-5">
            <li>Enter the domain you own for your website, such as <strong>myshop.lk</strong>. For a separate staff login, use a different address such as <strong>pos.myshop.lk</strong>. Leave either field blank to keep the standard address.</li>
            <li>Save your changes. For a public website, turn on <strong>Enable storefront</strong> under Themes. Saving the address alone does not connect it.</li>
            <li>Request DNS setup below. Return here for your records, add them at your domain provider, then ask us to verify the connection.</li>
          </ol>
          {domainDraft && <p className="mb-3 font-semibold">Save changes first. Replacing or removing a domain cancels its request and clears its records.</p>}
          {section==="domains" && !domainDraft && <DomainPanel key={JSON.stringify([baseline.storefront_custom_domain,baseline.pos_custom_domain])} saved={baseline} shop={shop} setLocks={setLocks}/>}
          <div className="mt-5 flex flex-wrap items-center gap-4">
            Need help?
            <a className="inline-flex items-center gap-2 font-semibold" href="https://wa.me/94773705634" target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/>WhatsApp</a>
            <a href="tel:+94773705634" className="inline-flex items-center gap-2 font-semibold"><Phone size={16}/>077 370 5634</a>
          </div>
        </div>
      </SettingsCard>

</div>
    {!studio&&section==="categories"&&setup}
    {!studio&&(section!=="categories"||categoryPlan||saved)&&(dirty||saved||loading)&&<div className="sf-save">{status}
    {dirty&&<button type="button" disabled={loading} onClick={()=>{if(confirm("Discard all unsaved storefront changes?")){setForm(baseline);setCategoryPlan(null);setSaved(false)}}}>Discard</button>}
    {dirty&&<button type="button" disabled={loading} onClick={saveDraft}>Save draft</button>}{commit}</div>}
    </form>
    {studio&&<ThemePreview key={categoryVersion} categoryPlan={categoryPlan} page={previewPage} setPage={setPreviewPage} shop={shop} form={form}/>}
    {categoriesOpened&&<div hidden={studio||section!=="categories"}><p className="mb-3 text-sm">Save each visibility change below separately. These switches apply to all themes. Theme-specific hiding applies only to empty starters.</p><CategoriesTab key={categoryVersion} shop={shop}/></div>}
    </div>
  );
}
/* ──────────────────────────────────────────────────────── BILLING TAB ─── */

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: "Rs. "+PLAN_LIMITS.starter.monthly_price.toLocaleString("en-US"),
    color: "#6366F1",
    features: ["500 products", "5 staff accounts", "1 location", "Online storefront", "Email support"],
    limits: "Best for small shops",
  },
  {
    id: "pro",
    name: "Pro",
    price: "Rs. "+PLAN_LIMITS.pro.monthly_price.toLocaleString("en-US"),
    color: "#7C3AED",
    featured: true,
    features: ["5,000 products", "20 staff accounts", "3 locations", "Online storefront", "Quotations & invoices", "Custom domain", "Priority support"],
    limits: "Most popular",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Rs. "+PLAN_LIMITS.enterprise.monthly_price.toLocaleString("en-US"),
    color: "#0F766E",
    features: ["Everything in Pro", "Unlimited products", "50 staff accounts", "10 locations", "Multi-store management", "API access", "White-label option", "Dedicated support"],
    limits: "For growing businesses",
  },
];

/* ──────────────────────────────────────────────────── PAYHERE TAB ─── */
function PayHereTab({ shop }) {
  const [form, setForm] = useState({
    payhere_enabled:         shop?.payhere_enabled ?? false,
    payhere_sandbox:         shop?.payhere_sandbox ?? true,
    payhere_merchant_id:     shop?.payhere_merchant_id ?? "",
    payhere_merchant_secret: shop?.payhere_merchant_secret ?? "",
    payhere_currency:        shop?.payhere_currency ?? "LKR",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  async function handleSave() {
    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
    await supabase.from("shops").update(form).eq("id", profile.shop_id);
    setSaved(true); setTimeout(() => setSaved(false), 2500);
    setSaving(false);
  }

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Status banner */}
      <div className={`rounded-2xl p-5 border-2 ${form.payhere_enabled ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30" : "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30"}`}>
        <div className="flex items-start gap-3">
          <span className="text-2xl">{form.payhere_enabled ? <UiCircleCheck aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> : <UiSettings aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>}</span>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white text-sm">
              {form.payhere_enabled ? "PayHere is enabled" : "PayHere is disabled"}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {form.payhere_enabled
                ? "Customers can pay online via PayHere on your storefront."
                : "Set up your PayHere credentials below. You can enable it once your PayHere account is approved."}
            </p>
          </div>
        </div>
      </div>

      {/* Credentials */}
      <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl border border-gray-200 dark:border-white/10 p-5 space-y-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Credentials</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Get your credentials from the{" "}
          <span className="font-medium text-violet-600 dark:text-violet-400">PayHere Merchant Portal</span>
          {" "}→ Integrations → Domain / App.
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Merchant ID</label>
            <input
              value={form.payhere_merchant_id}
              onChange={e => set("payhere_merchant_id", e.target.value)}
              placeholder="e.g. 1234567"
              className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Merchant Secret</label>
            <input
              type="password"
              value={form.payhere_merchant_secret}
              onChange={e => set("payhere_merchant_secret", e.target.value)}
              placeholder="Your merchant secret key"
              className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            <p className="text-xs text-gray-400 mt-1">This is stored securely and never shown publicly.</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Currency</label>
            <select
              value={form.payhere_currency}
              onChange={e => set("payhere_currency", e.target.value)}
              className="h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500">
              <option value="LKR">LKR — Sri Lankan Rupee</option>
              <option value="USD">USD — US Dollar</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mode + Enable toggles */}
      <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl border border-gray-200 dark:border-white/10 p-5 space-y-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Options</h3>
        {[
          {
            key: "payhere_sandbox",
            label: "Sandbox Mode",
            desc: "Use PayHere sandbox for testing. Turn off when going live.",
          },
          {
            key: "payhere_enabled",
            label: "Enable PayHere on Storefront",
            desc: "Show PayHere payment option at checkout.",
          },
        ].map(opt => (
          <div key={opt.key} className="flex items-center justify-between py-1">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{opt.label}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{opt.desc}</p>
            </div>
            <button onClick={() => set(opt.key, !form[opt.key])}
              className={`relative w-12 h-6 rounded-full transition-colors ${form[opt.key] ? "bg-violet-600" : "bg-gray-200 dark:bg-white/10"}`}>
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form[opt.key] ? "translate-x-6" : ""}`} />
            </button>
          </div>
        ))}
      </div>

      {/* Info box */}
      <div className="bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 rounded-2xl p-4 flex gap-3">
        <span className="text-blue-500 text-lg shrink-0"><UiInfo aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
        <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
          <p className="font-semibold">How to set up PayHere</p>
          <ol className="list-decimal list-inside space-y-0.5 text-blue-600 dark:text-blue-400">
            <li>Register at payhere.lk and apply for a merchant account</li>
            <li>Once approved, go to Integrations → Domain / App</li>
            <li>Add your storefront URL as an allowed domain</li>
            <li>Copy your Merchant ID and Secret, paste above</li>
            <li>Test in sandbox mode first, then disable sandbox when live</li>
          </ol>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={handleSave} disabled={saving}
          className="px-6 py-2.5 bg-violet-600 text-white font-semibold text-sm rounded-xl hover:bg-violet-700 disabled:opacity-50 transition-colors">
          {saving ? "Saving…" : "Save PayHere Settings"}
        </button>
        {saved && <span className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">✓ Saved</span>}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────── BILLING TAB ─── */
function BillingTab({ subscription, shop }) {
  const now = new Date();
  const trialEnds = subscription?.trial_ends_at ? new Date(subscription.trial_ends_at) : null;
  const daysLeft = trialEnds ? Math.max(0, Math.ceil((trialEnds - now) / (1000 * 60 * 60 * 24))) : 0;
  const isOnTrial = subscription?.plan === "trial";
  const isExpired = isOnTrial ? daysLeft === 0 : subscription?.status === "expired" || (subscription?.current_period_end && new Date(subscription.current_period_end) <= now);
  const isActive = subscription?.status === "active" && !isExpired;
  const currentPlan = PLANS.find((p) => p.id === subscription?.plan);

  const [planId,setPlanId]=useState(currentPlan?.id || "starter");

  return (
    <div className="flex flex-col gap-5">
      {/* Current plan card */}
      <SettingsCard title="Current Plan" description="Your subscription status and usage.">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-2xl font-bold ${isExpired ? "text-red-600 dark:text-red-400" : "text-gray-900 dark:text-white"}`}>
                {isOnTrial ? "Free Trial" : currentPlan?.name ?? "Unknown"}
              </span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                isExpired ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400"
                : isActive ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400"
                : "bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-400"
              }`}>
                {isExpired ? "Expired" : isActive ? "Active" : subscription?.status ?? "—"}
              </span>
            </div>
            {isOnTrial && !isExpired && (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {daysLeft} day{daysLeft !== 1 ? "s" : ""} remaining · Full access to all features
              </p>
            )}
            {isExpired && (
              <p className="text-sm text-red-600 dark:text-red-400">
                {isOnTrial?"Trial ended. Choose a plan below.":"Subscription expired. Renew below."}
              </p>
            )}
            {!isOnTrial && subscription?.current_period_end && (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Paid through {new Date(subscription.current_period_end).toLocaleDateString("en-LK", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            )}
          </div>

          {isOnTrial && (
            <div className="shrink-0">
              {!isExpired ? (
                <div className="relative w-16 h-16">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="#7C3AED" strokeWidth="3"
                      strokeDasharray={`${Math.min(100, (daysLeft / TRIAL_DAYS) * 100)} 100`} strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-lg font-bold text-gray-900 dark:text-white leading-none">{daysLeft}</span>
                    <span className="text-[9px] text-gray-500">days</span>
                  </div>
                </div>
              ) : (
                <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 rounded-full flex items-center justify-center text-2xl"><UiAlarmClock aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
              )}
            </div>
          )}
        </div>

        {/* Usage stats */}
        <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100 dark:border-white/10">
          {[
            { label: "Products", limit: subscription?.max_products ?? "—" },
            { label: "Staff", limit: subscription?.max_staff ?? "—" },
            { label: "Storefront", limit: subscription?.storefront_allowed ? "✓ Enabled" : "✗ Locked" },
          ].map((item) => (
            <div key={item.label} className="text-center p-3 rounded-xl bg-gray-50 dark:bg-white/5">
              <p className="text-sm font-bold text-gray-900 dark:text-white">{item.limit >= 1000 ? "Unlimited" : item.limit}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
            </div>
          ))}
        </div>
        <button type="button" className="mt-5 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white hover:bg-violet-700" onClick={()=>{setPlanId(currentPlan?.id||"starter");document.getElementById("subscription-payment")?.scrollIntoView({behavior:"smooth"})}}>Make a payment</button>
        <p className="text-sm mt-2">Renewing adds one month. A new plan or an expired subscription starts on approval.</p>
      </SettingsCard>
      <Transfers plan={planId} setPlan={setPlanId}/>
      {/* Plan cards */}
      <div>
        <h2 className="text-base font-bold text-gray-900 dark:text-white mb-4">Choose or renew your plan</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLANS.map((plan) => (
            <div key={plan.id}
              className={`relative rounded-2xl p-5 flex flex-col border transition-all ${
                plan.featured
                  ? "border-violet-500 shadow-lg shadow-violet-500/20 bg-gradient-to-b from-violet-600 to-indigo-700 text-white"
                  : "border-gray-200 dark:border-white/10 bg-white dark:bg-white/5"
              }`}>
              {plan.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white text-violet-700 text-[10px] font-bold px-3 py-0.5 rounded-full">
                  MOST POPULAR
                </div>
              )}
              <div className="mb-4">
                <h3 className={`font-bold text-lg ${plan.featured ? "text-white" : "text-gray-900 dark:text-white"}`}>{plan.name}</h3>
                <p className={`text-xs mt-0.5 ${plan.featured ? "text-white/70" : "text-gray-400"}`}>{plan.limits}</p>
                <div className="flex items-baseline gap-1 mt-3">
                  <span className={`text-2xl font-bold ${plan.featured ? "text-white" : "text-gray-900 dark:text-white"}`}>{plan.price}</span>
                  <span className={`text-sm ${plan.featured ? "text-white/60" : "text-gray-400"}`}>/month</span>
                </div>
              </div>

              <ul className="flex flex-col gap-1.5 flex-1 mb-5">
                {plan.features.map((f) => (
                  <li key={f} className={`flex items-center gap-2 text-sm ${plan.featured ? "text-white/90" : "text-gray-600 dark:text-gray-300"}`}>
                    <span className={`text-sm ${plan.featured ? "text-green-300" : "text-green-500"}`}>✓</span> {f}
                  </li>
                ))}
              </ul>

              <a href="#subscription-payment" onClick={()=>setPlanId(plan.id)}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90 ${
                  plan.featured
                    ? "bg-white text-violet-700"
                    : "bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                }`}>
{plan.id===subscription?.plan?"Renew by bank transfer":"Pay by bank transfer"}
              </a>
            </div>
          ))}
        </div>
      </div>


    </div>
  );
}

/* ─────────────────────────────────────────────── SHARED UI COMPONENTS ─── */

function SettingsCard({ title, description, children }) {
  return (
    <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl border border-gray-200 dark:border-white/10 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-white/10">
        <h2 className="font-semibold text-gray-900 dark:text-white">{title}</h2>
        {description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

function Field({ disabled, label, type = "text", value, onChange, placeholder, required, prefix, step, className = "" }) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3 text-sm text-gray-400 pointer-events-none">{prefix}</span>
        )}
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
          disabled={disabled} placeholder={placeholder} required={required} step={step}
          className={`w-full h-10 px-3 rounded-xl text-sm border bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-shadow ${prefix ? "pl-7" : ""}`}
        />
      </div>
    </div>
  );
}

function Toggle({ checked, onChange,label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative w-12 h-6 rounded-full transition-colors ${checked ? "bg-violet-600" : "bg-gray-300 dark:bg-gray-600"}`}>
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${checked ? "translate-x-6" : "translate-x-0"}`} />
    </button>
  );
}

function SaveBar({ loading, saved }) {
  return (
    <div className="flex items-center gap-4 sticky bottom-0 bg-white dark:bg-[#0A0A0F] border-t border-gray-200 dark:border-white/10 -mx-6 px-6 py-4">
      <button type="submit" disabled={loading}
        className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm rounded-xl transition-colors disabled:opacity-60">
        {loading ? "Saving..." : "Save changes"}
      </button>
      {saved && (
        <span className="flex items-center gap-1.5 text-sm font-medium text-green-600 dark:text-green-400">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          Saved successfully
        </span>
      )}
    </div>
  );
}

function LogoUpload({ shopId, logoUrl, onChange, favicon=false }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    e.target.value=""
    if(favicon && file.type!=="image/png"){setError("Choose a square PNG file.");return;}
    if (!["image/png","image/jpeg","image/webp","image/gif","image/svg+xml"].includes(file.type)) {
      setError("Please upload an image file (PNG, JPG, SVG, WebP).");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be smaller than 2 MB.");
      return;
    }

    setError(null);
    setUploading(true);

    try {
      const supabase = createClient();
      if(favicon){
        const image=await createImageBitmap(file)
        const valid=image.width===image.height&&image.width>=48
        image.close()
        if(!valid){setError("Use a square PNG at least 48 pixels wide.");return;}
      }
      const ext = file.type.split("/")[1].split("+")[0];
      const path = shopId+"/"+(favicon?"favicon":"logo")+"-"+crypto.randomUUID()+"."+ext;

      const { error: upErr } = await supabase.storage
        .from("shop-logos")
        .upload(path, file, { upsert: true, contentType: file.type });

      if (upErr) { setError(upErr.message); return; }

      const { data } = supabase.storage.from("shop-logos").getPublicUrl(path);
      // Bust cache by appending timestamp
      onChange(`${data.publicUrl}?t=${Date.now()}`);
    } catch (error) { setError(error.message || "Logo upload failed."); } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{favicon?"Shop favicon":"Shop Logo"}</label>
      <div className="flex items-center gap-4">
        {/* Preview */}
        <div className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 flex items-center justify-center overflow-hidden shrink-0">
          {logoUrl
            ? <img src={logoUrl} alt={favicon?"Shop favicon":"Logo"} className="w-full h-full object-contain" />
            : <span className="text-2xl"><UiStore aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span>
          }
        </div>

        <div className="flex flex-col gap-2">
          <button type="button" disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors disabled:opacity-50">
            {uploading ? (
              <>
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Uploading...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {favicon?(logoUrl?"Change favicon":"Upload favicon"):logoUrl ? "Change logo" : "Upload logo"}
              </>
            )}
          </button>
          <p className="text-xs text-gray-400 dark:text-gray-500">{favicon?"Square PNG · 192×192 recommended · Max 2 MB. Defaults to your shop logo.":"PNG, JPG, SVG or WebP · Max 2 MB · Recommended: 400×400px square"}</p>
          {favicon&&logoUrl&&<button type="button" className="text-xs text-rose-500 text-left" onClick={()=>onChange("")}>Remove favicon</button>}
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
      </div>
      <input ref={fileRef} type="file" accept={favicon?"image/png":"image/*"} className="hidden" onChange={handleFile} />
    </div>
  );
}
