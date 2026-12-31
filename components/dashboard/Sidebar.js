"use client";

import Appearance from "@/components/dashboard/Appearance"
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X, LayoutDashboard, ShoppingCart, Package, Tag, Warehouse,
  Receipt, FileText, FileBadge, Users, BarChart2,
  Globe, UserCheck, Settings, CreditCard, Clock, Store, Truck,
  Award, ScanLine, ClipboardList, Percent, Ticket, Star,
  Wallet, TrendingUp, ShieldAlert
} from "lucide-react";

const NAV = [
  {
    label: "Main",
    items: [
      { href: "/dashboard", label: "Dashboard",    icon: LayoutDashboard },
      { href: "/locations", label: "Locations", icon: Warehouse },
      { href: "/pos",       label: "POS Terminal", icon: ShoppingCart },
    ],
  },
  {
    label: "Catalog",
    items: [
      { href: "/products",        label: "Products",        icon: Package },
      { href: "/categories",      label: "Categories",      icon: Tag },
      { href: "/brands",          label: "Brands",          icon: Award },
      { href: "/inventory",       label: "Inventory",       icon: Warehouse },
      { href: "/barcode-labels",  label: "Barcode Labels",  icon: ScanLine },
      { href: "/suppliers",       label: "Suppliers",       icon: Truck },
      { href: "/purchase-orders", label: "Purchase Orders", icon: ClipboardList },
    ],
  },
  {
    label: "Sales",
    items: [
      { href: "/orders",     label: "Orders",     icon: Receipt },
      { href: "/quotations", label: "Quotations", icon: FileText },
      { href: "/invoices",   label: "Invoices",   icon: FileBadge },
      { href: "/customers",  label: "Customers",  icon: Users },
    ],
  },
  {
    label: "Marketing",
    items: [
      { href: "/promotions", label: "Promotions",  icon: Percent },
      { href: "/coupons",    label: "Coupons",     icon: Ticket },
      { href: "/loyalty",    label: "Loyalty",     icon: Star },
    ],
  },
  {
    label: "Finance",
    items: [
      { href: "/expenses",     label: "Expenses",     icon: Wallet },
      { href: "/profit-loss",  label: "Profit & Loss", icon: TrendingUp },
      { href: "/installments", label: "Installments", icon: CreditCard },
    ],
  },
  {
    label: "Insights",
    items: [
      { href: "/reports", label: "Reports", icon: BarChart2 },
    ],
  },
  {
    label: "Manage",
    items: [
      { href: "/online-orders", label: "Online Orders", icon: Globe },
      { href: "/staff",            label: "Staff",      icon: UserCheck },
      { href: "/settings",         label: "Settings",   icon: Settings },
    ],
  },
];

export default function Sidebar({ shop, subscription, isSuperAdmin = false }) {
  const pathname = usePathname();

  const isOnTrial = subscription?.plan === "trial";
  const trialEnds = subscription?.trial_ends_at ? new Date(subscription.trial_ends_at) : null;
  const daysLeft = trialEnds ? Math.max(0, Math.ceil((trialEnds - new Date()) / (1000 * 60 * 60 * 24))) : 0;
  const isExpired = isOnTrial && daysLeft === 0;

  const navigation = (
    <aside className="flex flex-col h-full w-60 shrink-0 bg-white dark:bg-[#111113] border-r border-gray-200 dark:border-white/8">
      {/* Shop name */}
      <div className="h-14 flex items-center px-4 border-b border-gray-100 dark:border-white/8 shrink-0 gap-3">
        <div className="w-7 h-7 rounded-lg owner-badge flex items-center justify-center shrink-0">
          <span className="text-white text-xs font-bold">{shop?.name?.[0]?.toUpperCase() ?? "C"}</span>
        </div>
        <span className="font-semibold text-gray-900 dark:text-white text-sm truncate">
          {shop?.name ?? "Ceylonra"}
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
        <div className="md:hidden px-2"><p className="text-xs mb-2 font-semibold">Appearance</p><Appearance/></div>
        {NAV.map((group) => (
          <div key={group.label}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 px-2 mb-1.5">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = item.href === "/dashboard"
                  ? pathname === "/dashboard" || pathname === "/"
                  : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href} className={item.href==="/pos"?"hidden md:block":undefined}>
                    <Link href={item.href}
                      className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm font-medium transition-all ${
                        active
                          ? "bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300"
                          : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white"
                      }`}>
                      <Icon className={`w-4 h-4 shrink-0 ${active ? "text-violet-600 dark:text-violet-400" : ""}`} />
                      {item.label}
                      {active && <span className="owner-active-dot ml-auto w-1.5 h-1.5 rounded-full shrink-0" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Trial/billing footer */}
      <div className="p-3 border-t border-gray-100 dark:border-white/8 shrink-0 space-y-2">
        {isOnTrial && (
          <Link href="/billing"
            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
              isExpired
                ? "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20"
                : "bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-500/20"
            }`}>
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span className="flex-1">
              {isExpired ? "Trial expired" : `Trial: ${daysLeft}d left`}
            </span>
            <span className="text-[10px] font-bold">Upgrade →</span>
          </Link>
        )}

        <Link href="/settings?tab=storefront"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-gray-500 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
          <Store className="w-3.5 h-3.5 shrink-0" />
          {shop?.slug ? `store/${shop.slug}` : "Your storefront"}
        </Link>

        {isSuperAdmin && (
          <Link href="/admin"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/10 hover:bg-violet-100 dark:hover:bg-violet-500/20 transition-colors">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            Super Admin
          </Link>
        )}
      </div>
    </aside>
  );
  return <>
    <div className="hidden lg:block h-full shrink-0">{navigation}</div>
    <dialog id="dashboard-menu" aria-label="Dashboard navigation" className="m-0 h-dvh max-h-dvh p-0 backdrop:bg-black/50"
      onClick={e=>{if(e.target===e.currentTarget||e.target.closest("a"))e.currentTarget.close()}}>
      <button aria-label="Close navigation" className="absolute top-2 right-2 bg-white dark:bg-zinc-900 dark:text-white rounded-lg p-2" onClick={e=>e.currentTarget.closest("dialog").close()}><X size={18}/></button>
      {navigation}
    </dialog>
  </>
}
