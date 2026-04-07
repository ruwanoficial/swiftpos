"use client";

import Link from "next/link";
import { useState } from "react";
import { X, AlertTriangle, Clock } from "lucide-react";

export default function TrialBanner({ daysLeft, isExpired, shopName }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  const waMsg = encodeURIComponent(
    `Hi! I'd like to extend my SwiftPOS trial.\n\nShop: ${shopName}\n\nCan I get a 7-day extension please?`
  );

  if (isExpired) {
    return (
      <div className="bg-rose-600 text-white px-4 py-2.5 flex items-center justify-between gap-4 text-sm shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span className="font-semibold">Trial expired</span>
          <span className="text-rose-200 hidden sm:inline">— New sales are paused. Choose a plan to continue.</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a href={`https://wa.me/94773705634?text=${waMsg}`} target="_blank" rel="noopener noreferrer"
            className="bg-white text-rose-600 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-rose-50 transition-colors whitespace-nowrap">
            Extend free
          </a>
          <Link href="/billing" className="bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap">
            Upgrade →
          </Link>
        </div>
      </div>
    );
  }

  if (daysLeft <= 7) {
    return (
      <div className="bg-amber-500 text-white px-4 py-2.5 flex items-center justify-between gap-4 text-sm shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Clock className="w-4 h-4 shrink-0" />
          <span className="font-semibold">{daysLeft} day{daysLeft !== 1 ? "s" : ""} left on trial</span>
          <span className="text-amber-100 hidden sm:inline">— All features are still active.</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/billing" className="bg-white text-amber-600 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-amber-50 transition-colors whitespace-nowrap">
            View plans →
          </Link>
          <button onClick={() => setDismissed(true)} className="text-amber-100 hover:text-white p-0.5 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}
