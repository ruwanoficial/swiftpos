"use client";

import { formatDistanceToNow } from "date-fns";
import { Bell, ShoppingBag, AlertTriangle, CheckCircle, Info } from "lucide-react";

const TYPE_CONFIG = {
  new_order:       { icon: ShoppingBag, color: "text-violet-400", bg: "bg-violet-400/10" },
  low_stock:       { icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-400/10" },
  storefront_order:{ icon: ShoppingBag,  color: "text-blue-400",   bg: "bg-blue-400/10"  },
  payment:         { icon: CheckCircle,  color: "text-green-400",  bg: "bg-green-400/10" },
  default:         { icon: Info,         color: "text-gray-400",   bg: "bg-gray-400/10"  },
};

function NotificationCard({ n }) {
  const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.default;
  const Icon = cfg.icon;

  return (
    <div className={`bg-[#1a1a1a] rounded-2xl p-4 flex gap-3 ${!n.read ? "border border-violet-500/20" : ""}`}>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
        <Icon className={`w-4 h-4 ${cfg.color}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-white leading-snug">{n.title}</p>
          {!n.read && (
            <span className="w-2 h-2 rounded-full bg-violet-500 flex-shrink-0 mt-1" />
          )}
        </div>
        {n.body && <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{n.body}</p>}
        <p className="text-[10px] text-gray-600 mt-1.5">
          {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
        </p>
      </div>
    </div>
  );
}

export default function MobileNotificationsClient({ notifications }) {
  const unread = notifications.filter(n => !n.read).length;

  return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Alerts</h1>
          {unread > 0 && (
            <p className="text-xs text-violet-400 mt-0.5">{unread} unread</p>
          )}
        </div>
        <div className="w-10 h-10 rounded-2xl bg-violet-500/10 flex items-center justify-center">
          <Bell className="w-5 h-5 text-violet-400" />
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-20">
          <Bell className="w-10 h-10 text-gray-700 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">No alerts yet</p>
          <p className="text-gray-600 text-xs mt-1">We'll notify you about orders and stock</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => <NotificationCard key={n.id} n={n} />)}
        </div>
      )}
    </div>
  );
}
