"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Globe,
  Mail,
  LayoutDashboard,
  Store,
  Users,
  CreditCard,
  BarChart2,
  Paintbrush,
  ChartNoAxesCombined,
} from "lucide-react";
const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/visitors", label: "Visitors", icon: ChartNoAxesCombined },
  { href: "/admin/shops", label: "Shops", icon: Store },
  { href: "/admin/domains", label: "Domains", icon: Globe },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/billing", label: "Billing", icon: CreditCard },
  { href: "/admin/email", label: "Email", icon: Mail },
  { href: "/admin/stats", label: "Sales analytics", icon: BarChart2 },
  { href: "/admin/branding", label: "Branding", icon: Paintbrush },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Administration">
      {NAV.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={
            path === href || (href !== "/admin" && path.startsWith(href + "/"))
              ? "page"
              : undefined
          }
        >
          <Icon size={18} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
