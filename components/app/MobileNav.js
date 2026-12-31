"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ShoppingBag, Bell, User } from "lucide-react";

const TABS = [
  { href: "/app",               label: "Dashboard",    icon: LayoutDashboard },
  { href: "/app/orders",        label: "Orders",       icon: ShoppingBag },
  { href: "/app/notifications", label: "Alerts",       icon: Bell },
  { href: "/app/profile",       label: "Profile",      icon: User },
];

export default function MobileNav({ shop, userName }) {
  const pathname = usePathname();

  return (
    <nav className="shrink-0 bg-white shadow-sm dark:bg-[#111111] border-t border-slate-200 dark:border-white/8 safe-bottom">
      <div className="flex items-stretch h-16">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = href === "/app" ? pathname === "/app" : pathname.startsWith(href);
          return (
            <Link prefetch={false} aria-current={active?"page":undefined} key={href} href={href}
              className={`relative flex-1 flex flex-col items-center justify-center gap-1 transition-colors ${
                active ? "text-violet-700 dark:text-violet-300" : "text-slate-600 dark:text-slate-300 hover:text-gray-400"
              }`}>
              {active&&<span className="owner-active-dot absolute top-0 h-0.5 w-8 rounded-full"/>}
              <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 1.75} />
              <span className="text-[11px] font-semibold tracking-wide">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
