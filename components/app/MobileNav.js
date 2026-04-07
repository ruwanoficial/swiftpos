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
    <nav className="fixed bottom-0 inset-x-0 z-50 bg-[#111111] border-t border-white/8 safe-bottom">
      <div className="flex items-stretch h-16">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = href === "/app" ? pathname === "/app" : pathname.startsWith(href);
          return (
            <Link key={href} href={href}
              className={`flex-1 flex flex-col items-center justify-center gap-1 transition-colors ${
                active ? "text-violet-400" : "text-gray-600 hover:text-gray-400"
              }`}>
              <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 1.75} />
              <span className="text-[10px] font-semibold tracking-wide">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
