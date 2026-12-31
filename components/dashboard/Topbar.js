"use client";
import ShopGuide from "./ShopGuide";
import { Menu, TriangleAlert as UiTriangleAlert, ShoppingBag as UiShoppingBag, CreditCard as UiCreditCard, Info as UiInfo, Bell as UiBell } from "lucide-react";


import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "next-themes";
import { formatDistanceToNow } from "date-fns";

function getTrialInfo(subscription) {
  if (!subscription || subscription.plan !== "trial") return null;
  const now = new Date();
  const ends = new Date(subscription.trial_ends_at);
  const msLeft = ends - now;
  const daysLeft = Math.max(0, Math.ceil(msLeft / (1000 * 60 * 60 * 24)));
  return { daysLeft, expired: daysLeft === 0 };
}

const NOTIF_ICONS = {
  low_stock:       { icon: <UiTriangleAlert aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, color: "text-amber-500" },
  storefront_order:{ icon: <UiShoppingBag aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, color: "text-violet-500" },
  installment_due: { icon: <UiCreditCard aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, color: "text-blue-500" },
  system:          { icon: <UiInfo aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, color: "text-gray-500" },
};

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  const fetchNotifs = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications?limit=15");
      if (!res.ok) return;
      const data = await res.json();
      setNotifications(data.notifications ?? []);
      setUnread(data.unreadCount ?? 0);
    } catch {}
  }, []);

  useEffect(() => {
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifs]);

  useEffect(() => {
    if (!open) return;
    function handler(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  async function markAllRead() {
    setLoading(true);
    await fetch("/api/notifications", { method: "PATCH" });
    setUnread(0);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setLoading(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button data-guide="alerts" aria-label="Notifications" onClick={() => setOpen(o => !o)}
        className="relative p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white bg-gray-50 hover:bg-gray-100 dark:bg-white/5 dark:hover:bg-white/10 rounded-full transition-colors">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed top-16 right-2 sm:absolute sm:right-0 sm:top-12 z-30 w-80 max-w-[95vw] bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-2xl border border-gray-200 dark:border-white/10 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-white/10">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-gray-900 dark:text-white">Notifications</span>
              {unread > 0 && (
                <span className="px-1.5 py-0.5 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold rounded-full">
                  {unread}
                </span>
              )}
            </div>
            {unread > 0 && (
              <button onClick={markAllRead} disabled={loading}
                className="text-xs text-violet-600 dark:text-violet-400 font-medium hover:opacity-70 disabled:opacity-40">
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-gray-50 dark:divide-white/5">
            {notifications.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-2xl mb-1"><UiBell aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></p>
                <p className="text-sm text-gray-400 dark:text-gray-600">No notifications yet</p>
              </div>
            ) : (
              notifications.map(n => {
                const cfg = NOTIF_ICONS[n.type] ?? NOTIF_ICONS.system;
                const inner = (
                  <div key={n.id} className={`flex gap-3 px-4 py-3 transition-colors hover:bg-gray-50 dark:hover:bg-white/3 ${!n.read ? "bg-violet-50/50 dark:bg-violet-500/5" : ""}`}>
                    <span className="text-lg leading-none mt-0.5 shrink-0">{cfg.icon}</span>
                    <div className="min-w-0">
                      <p className={`text-sm leading-tight ${!n.read ? "font-semibold text-gray-900 dark:text-white" : "text-gray-700 dark:text-gray-300"}`}>
                        {n.title}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                        {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                      </p>
                    </div>
                    {!n.read && <span className="w-2 h-2 bg-violet-500 rounded-full shrink-0 mt-1.5 ml-auto" />}
                  </div>
                );
                return n.link ? (
                  <Link key={n.id} href={n.link} onClick={() => setOpen(false)}>{inner}</Link>
                ) : (
                  <div key={n.id}>{inner}</div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Topbar({ user, subscription }) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => setMounted(true), []);

  const trial = getTrialInfo(subscription);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const initials = user?.full_name
    ?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) ?? "??";

  return (
    <header className="shrink-0 transition-colors" style={{ borderBottom: "1px solid" }}
      data-component="topbar">
      <style>{`
        [data-component="topbar"] {
          background: white;
          border-color: #e5e7eb;
        }
        .dark [data-component="topbar"] {
          background: #121212;
          border-color: rgba(255,255,255,0.1);
        }
      `}</style>

      {/* Trial banner */}
      {trial && (
        <div className={`flex items-center justify-between px-6 py-2 text-sm font-medium ${
          trial.expired
            ? "bg-red-500 text-white"
            : trial.daysLeft <= 2
            ? "bg-orange-500 text-white"
            : "bg-violet-600 text-white"
        }`}>
          <span>
            {trial.expired
              ? "Your trial has ended. Upgrade to continue using Ceylonra."
              : `Your free trial ends in ${trial.daysLeft} day${trial.daysLeft !== 1 ? "s" : ""}.`}
          </span>
          <Link href="/billing"
            className="ml-4 px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold transition-colors whitespace-nowrap">
            {trial.expired ? "Upgrade now →" : "See plans →"}
          </Link>
        </div>
      )}

      <div className="h-14 flex items-center justify-between px-2 sm:px-6">
        <div className="flex items-center gap-2"><button className="lg:hidden p-2" aria-label="Open navigation" onClick={()=>document.getElementById("dashboard-menu")?.showModal()}><Menu size={20}/></button>
        <Link href="/app" className="md:hidden text-sm font-semibold text-violet-700 dark:text-violet-300">Mobile home</Link>
        <Link data-guide="register" href="/pos"
          className="hidden md:flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          Open POS
        </Link></div>

        {/* Right */}
        <div className="flex items-center gap-1 sm:gap-3 relative">
          <ShopGuide user={user}/>
          {/* Notification Bell */}
          <NotificationBell />

          {/* Theme Toggle */}
          {mounted && (
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="hidden md:block p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white bg-gray-50 hover:bg-gray-100 dark:bg-white/5 dark:hover:bg-white/10 rounded-full transition-colors"
              title={theme==="dark"?"Switch to light mode":"Switch to dark mode"}>
              {theme === "dark" ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
          )}

          {/* Plan badge */}
          {subscription && subscription.plan !== "trial" && (
            <span className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300">
              ✦ {subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)}
            </span>
          )}

          {/* Billing shortcut */}
          <Link href="/billing"
            className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            Billing
          </Link>

          {/* User menu */}
          <button onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">{initials}</span>
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200 hidden max-w-36 truncate sm:block">
              {user?.full_name ?? "Account"}
            </span>
            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-12 z-20 w-52 bg-white dark:bg-[#1C1C1E] rounded-xl shadow-xl border border-gray-200 dark:border-white/10 py-1.5 text-sm">
                <div className="px-4 py-2.5 border-b border-gray-100 dark:border-white/10">
                  <p className="font-semibold text-gray-900 dark:text-white truncate">{user?.full_name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
                  {trial && !trial.expired && (
                    <p className="text-xs mt-1 font-medium text-violet-600 dark:text-violet-400">
                      Trial: {trial.daysLeft}d left
                    </p>
                  )}
                </div>
                <Link href="/settings" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Settings
                </Link>
                <Link href="/billing" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  Billing & Plans
                </Link>
                <button onClick={handleSignOut}
                  className="w-full flex items-center gap-2 px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
