"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  User, Store, ChevronRight, LogOut, ExternalLink,
  Shield, Bell, BarChart2, ShoppingBag,
} from "lucide-react";

function MenuItem({ icon: Icon, label, sublabel, href, onClick, accent = false, danger = false }) {
  const inner = (
    <div className={`flex items-center gap-3 px-4 py-3.5 ${danger ? "hover:bg-rose-500/5" : "hover:bg-white/5"} transition-colors`}>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
        danger ? "bg-rose-500/10" : accent ? "bg-violet-500/10" : "bg-white/5"
      }`}>
        <Icon className={`w-4 h-4 ${danger ? "text-rose-700 dark:text-rose-400" : accent ? "text-violet-700 dark:text-violet-300" : "text-slate-600 dark:text-slate-300"}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${danger ? "text-rose-700 dark:text-rose-400" : "text-slate-900 dark:text-white"}`}>{label}</p>
        {sublabel && <p className="text-xs text-slate-600 dark:text-slate-300 truncate">{sublabel}</p>}
      </div>
      <ChevronRight className="w-4 h-4 text-slate-600 dark:text-slate-300 flex-shrink-0" />
    </div>
  );

  if (href) {
    return (
      <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
        {inner}
      </a>
    );
  }
  return <button className="w-full text-left" onClick={onClick}>{inner}</button>;
}

function Section({ title, children }) {
  return (
    <div>
      {title && <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold uppercase tracking-widest px-4 mb-1">{title}</p>}
      <div className="bg-white shadow-sm ring-1 ring-slate-200/80 dark:ring-white/10 dark:bg-[#1C1C1E] rounded-2xl overflow-hidden divide-y divide-slate-200 dark:divide-white/5">
        {children}
      </div>
    </div>
  );
}

export default function MobileProfileClient({ user, shop }) {
  const [signingOut, setSigningOut] = useState(false);
  const router = useRouter();

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  const initials = user.full_name
    ? user.full_name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)
    : user.email?.[0]?.toUpperCase() ?? "?";

  return (
    <div className="px-4 pt-6 pb-4 space-y-5">
      {/* Avatar + name */}
      <div className="flex flex-col items-center py-4 gap-3">
        <div className="w-20 h-20 rounded-3xl bg-violet-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
          {initials}
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-slate-900 dark:text-white">{user.full_name ?? "—"}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">{user.email}</p>
          <span className="mt-1.5 inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-300 capitalize">
            {user.role ?? "staff"}
          </span>
        </div>
      </div>

      {/* Shop info */}
      <Section title="Shop">
        <div className="flex items-center gap-3 px-4 py-3.5">
          {shop?.logo_url ? (
            <img src={shop.logo_url} alt={shop.name} className="w-9 h-9 rounded-xl object-cover" />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center">
              <Store className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 dark:text-white">{shop?.name ?? "—"}</p>
            {shop?.slug && <p className="text-xs text-slate-600 dark:text-slate-300 truncate">/{shop.slug}</p>}
          </div>
        </div>
        {shop?.slug && (
          <MenuItem
            icon={ExternalLink}
            label="View Storefront"
            sublabel={`/store/${shop.slug}`}
            href={`/store/${shop.slug}`}
          />
        )}
      </Section>

      {/* Quick links to full dashboard */}
      <Section title="Quick Access">
        <MenuItem
          icon={BarChart2}
          label="Full Reports"
          sublabel="Sales and performance"
          href="/reports"
          accent
        />
        <MenuItem
          icon={ShoppingBag}
          label="Manage Products"
          href="/products"
          accent
        />
        <MenuItem
          icon={Bell}
          label="Shop settings"
          href="/settings"
          accent
        />
        <MenuItem
          icon={Shield}
          label="Full dashboard"
          href="/dashboard"
          accent
        />
      </Section>

      {/* Account actions */}
      <Section title="Account">
        <MenuItem
          icon={LogOut}
          label={signingOut ? "Signing out…" : "Sign Out"}
          danger
          onClick={handleSignOut}
        />
      </Section>

      <p className="text-center text-xs text-slate-600 dark:text-slate-300 pb-2">Ceylonra · Mobile Companion</p>
    </div>
  );
}
