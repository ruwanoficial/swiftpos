import Link from "next/link";
import { AlertTriangle, Clock } from "lucide-react";

export default function TrialBanner({ daysLeft, isExpired, deadline }) {
  const Icon = isExpired ? AlertTriangle : Clock;
  return (
    <aside
      className={
        "shrink-0 flex items-center justify-between gap-3 px-4 py-2 text-white text-sm " +
        (isExpired ? "bg-rose-700" : "bg-blue-800")
      }
    >
      <div className="flex items-center gap-3">
        <Icon className="shrink-0" size={18} />
        <div>
          <strong>
            {isExpired
              ? "Trial ended. New sales are paused."
              : daysLeft +
                " day" +
                (daysLeft === 1 ? "" : "s") +
                " left in your trial."}
          </strong>
          {deadline && (
            <p className="text-xs">
              Upgrade before {deadline} to avoid permanent shop deletion.
              Pending payments pause deletion.
            </p>
          )}
        </div>
      </div>
      <Link
        href="/settings?tab=billing"
        className="rounded-lg bg-white px-3 py-2 text-xs text-blue-950 font-bold whitespace-nowrap"
      >
        View plans
      </Link>
    </aside>
  );
}
