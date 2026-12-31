"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";

import { formatDistanceToNow } from "date-fns";
import { Bell, ShoppingBag, AlertTriangle, CheckCircle, Info } from "lucide-react";

const TYPE_CONFIG = {
  new_order:       { icon: ShoppingBag, color: "text-violet-700 dark:text-violet-300", bg: "bg-violet-400/10" },
  low_stock:       { icon: AlertTriangle, color: "text-amber-700 dark:text-amber-400", bg: "bg-amber-400/10" },
  storefront_order:{ icon: ShoppingBag,  color: "text-blue-700 dark:text-blue-400",   bg: "bg-blue-400/10"  },
  payment:         { icon: CheckCircle,  color: "text-green-700 dark:text-green-400",  bg: "bg-green-400/10" },
  default:         { icon: Info,         color: "text-slate-600 dark:text-slate-300",   bg: "bg-gray-400/10"  },
};

function NotificationCard({ n }) {
  const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.default;
  const Icon = cfg.icon;

  return (
    <div className={`bg-white shadow-sm ring-1 ring-slate-200/80 dark:ring-white/10 dark:bg-[#1C1C1E] rounded-2xl p-4 flex gap-3 ${!n.read ? "border border-violet-500/20" : ""}`}>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
        <Icon className={`w-4 h-4 ${cfg.color}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">{n.title}</p>
          {!n.read && (
            <span className="w-2 h-2 rounded-full bg-violet-500 flex-shrink-0 mt-1" />
          )}
        </div>
        {n.body && <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">{n.body}</p>}
        <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1.5">
          {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
        </p>
      </div>
    </div>
  );
}

export default function MobileNotificationsClient({ notifications }) {
  const router=useRouter()
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState(false)
  async function markRead(){
    setBusy(true)
    setError(false)
    try{
      const res=await fetch("/api/notifications",{method:"PATCH"})
      if(!res.ok)throw Error()
      router.refresh()
    }catch{setError(true)}finally{setBusy(false)}
  }
  const unread = notifications.filter(n => !n.read).length;

  return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Alerts</h1>
          {unread > 0 && (
            <p className="text-xs text-violet-700 dark:text-violet-300 mt-0.5">{unread} unread</p>
          )}
        </div>
        <div className="w-10 h-10 rounded-2xl bg-violet-500/10 flex items-center justify-center">
          <Bell className="w-5 h-5 text-violet-700 dark:text-violet-300" />
        </div>
      </div>

      {unread>0&&<button type="button" disabled={busy} onClick={markRead} className="text-violet-700 dark:text-violet-300 font-semibold text-sm pb-4">Mark all as read</button>}
      {error&&<p role="alert">Could not update alerts. Try again.</p>}
      {notifications.length === 0 ? (
        <div className="text-center py-20">
          <Bell className="w-10 h-10 text-slate-600 dark:text-slate-300 mx-auto mb-3" />
          <p className="text-slate-600 dark:text-slate-300 text-sm">No alerts yet</p>
          <p className="text-slate-600 dark:text-slate-300 text-xs mt-1">We'll notify you about orders and stock</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => <NotificationCard key={n.id} n={n} />)}
        </div>
      )}
    </div>
  );
}
