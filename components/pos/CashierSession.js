"use client";

import { useState } from "react";
import { useSessionStore } from "@/lib/store/session-store";
import { formatCurrency } from "@/lib/utils/format";
import { format } from "date-fns";
import { Lock, Unlock, DollarSign, X, Clock, AlertCircle } from "lucide-react";

// ── Open Session Gate ────────────────────────────────────────────────────────
// Shown instead of the POS when no session is open

export function SessionGate({ locationId, cashierName, children }) {
  const session = useSessionStore(s => s.session);
  const openSession = useSessionStore(s => s.openSession);
  const [float, setFloat] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if(session?.locationId && session.locationId!==locationId)return <div className="p-8 space-y-4"><h2 className="font-bold">Register opened at another location</h2><p>Return to that location to finish outstanding sales. Close the old session before opening this register.</p><SessionBadge /></div>;
  if (session) return children;

  function handleOpen(e) {
    e.preventDefault();
    setSubmitting(true);
    openSession({ locationId, float, cashierName });
    setSubmitting(false);
  }

  return (
    <div className="flex h-full items-center justify-center bg-gray-50 dark:bg-[#0A0A0F] p-6">
      <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl w-full max-w-sm p-8">
        <div className="w-12 h-12 bg-violet-100 dark:bg-violet-500/20 rounded-2xl flex items-center justify-center mb-6">
          <Lock className="w-6 h-6 text-violet-600 dark:text-violet-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Open Cashier Session</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Enter the float amount (starting cash in the till) to begin.
        </p>

        <form onSubmit={handleOpen} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Opening Float (Rs.)
            </label>
            <input
              type="number" inputMode="decimal" step="0.01" min="0"
              value={float} onChange={e => setFloat(e.target.value)}
              placeholder="e.g. 5000.00"
              autoFocus
              className="w-full h-11 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-lg font-bold focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">This is the cash you start with. Enter 0 if none.</p>
          </div>

          <button type="submit" disabled={submitting}
            className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-colors">
            <Unlock className="w-4 h-4 inline mr-2" />
            Open Session
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Session Status Badge (in POS topbar) ─────────────────────────────────────

export function SessionBadge({ onClose }) {
  const session = useSessionStore(s => s.session);
  const [showClose, setShowClose] = useState(false);

  if (!session) return null;

  const openedAt = new Date(session.openedAt);

  return (
    <>
      <button onClick={() => setShowClose(true)}
        className="flex items-center gap-1.5 text-xs font-medium text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-500/15 px-2.5 py-1 rounded-lg hover:bg-green-100 dark:hover:bg-green-500/25 transition-colors">
        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
        Session open · {format(openedAt, "HH:mm")}
      </button>

      {showClose && <CloseSessionModal onDone={() => { setShowClose(false); onClose?.(); }} />}
    </>
  );
}

// ── Close Session Modal ───────────────────────────────────────────────────────

function CloseSessionModal({ onDone }) {
  const session = useSessionStore(s => s.session);
  const closeSession = useSessionStore(s => s.closeSession);
  const [counted, setCounted] = useState("");
  const [step, setStep] = useState("count"); // count | summary

  if (!session) return null;

  const float = session.float;
  const countedVal = parseFloat(counted) || 0;
  const openedAt = new Date(session.openedAt);
  const duration = Math.round((Date.now() - openedAt.getTime()) / 60000);

  function handleClose() {
    closeSession();
    onDone();
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" />
      <div className="relative bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl w-full max-w-sm">

        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10">
          <h2 className="font-bold text-gray-900 dark:text-white">Close Session</h2>
          <button onClick={onDone} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>

        {step === "count" ? (
          <div className="p-6 space-y-4">
            <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Session opened</span>
                <span>{format(openedAt, "HH:mm 'on' MMM d")}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Duration</span>
                <span>{duration < 60 ? `${duration}m` : `${Math.floor(duration/60)}h ${duration%60}m`}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Opening float</span>
                <span>{formatCurrency(float)}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Count cash in till (Rs.)
              </label>
              <input
                type="number" inputMode="decimal" step="0.01" min="0"
                value={counted} onChange={e => setCounted(e.target.value)}
                placeholder="0.00"
                autoFocus
                className="w-full h-11 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-lg font-bold focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <button onClick={() => setStep("summary")} disabled={counted === ""}
              className="w-full py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white font-bold rounded-xl transition-colors">
              See Summary
            </button>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Opening float</span>
                <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(float)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Cash counted</span>
                <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(countedVal)}</span>
              </div>
              <div className={`flex justify-between pt-2 border-t border-gray-100 dark:border-white/10 font-bold ${
                countedVal >= float ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"
              }`}>
                <span>Difference</span>
                <span>{countedVal >= float ? "+" : ""}{formatCurrency(countedVal - float)}</span>
              </div>
            </div>

            {Math.abs(countedVal - float) > 10 && (
              <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  There is a {formatCurrency(Math.abs(countedVal - float))} discrepancy. Make sure you have counted correctly.
                </p>
              </div>
            )}

            <div className="flex gap-2">
              <button onClick={() => setStep("count")}
                className="flex-1 py-2.5 border border-gray-200 dark:border-white/10 text-sm font-semibold text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5">
                Back
              </button>
              <button onClick={handleClose}
                className="flex-1 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-bold rounded-xl hover:bg-gray-700 dark:hover:bg-gray-100">
                Close Session
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
