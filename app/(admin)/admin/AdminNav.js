"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Globe,
  LayoutDashboard,
  Store,
  Users,
  CreditCard,
  BarChart2,
  Settings,
  ChartNoAxesCombined,
} from "lucide-react";
const groups = [
  [
    "Insights",
    [
      ["", "Overview", LayoutDashboard],
      ["visitors", "Visitors", ChartNoAxesCombined],
      ["stats", "Sales analytics", BarChart2],
    ],
  ],
  [
    "Management",
    [
      ["shops", "Shops", Store],
      ["users", "Users", Users],
      ["domains", "Domains", Globe],
      ["billing", "Billing", CreditCard],
    ],
  ],
  ["Platform", [["settings", "Settings", Settings]]],
];
export default function AdminNav() {
  const router = useRouter();
  const path = usePathname();
  const current = ["/admin/branding", "/admin/email"].includes(path)
    ? "settings"
    : path.split("/")[2] || "";
  return (
    <nav aria-label="Administration">
      <select
        className="admin-jump"
        aria-label="Go to admin page"
        value={current}
        onChange={(e) =>
          router.push(e.target.value ? "/admin/" + e.target.value : "/admin")
        }
      >
        {groups.map(([group, items]) => (
          <optgroup key={group} label={group}>
            {items.map(([key, label]) => (
              <option key={label} value={key}>
                {label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {groups.map(([group, items]) => (
        <div className="admin-group" key={group}>
          <span>{group}</span>
          {items.map(([key, label, Icon]) => (
            <Link
              key={label}
              href={key ? "/admin/" + key : "/admin"}
              aria-current={current === key ? "page" : undefined}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
