"use client";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";

export default function Appearance() {
  const { resolvedTheme, setTheme } = useTheme();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <div
      role="group"
      aria-label="Appearance"
      className="inline-flex rounded-xl p-1 bg-slate-200/70 dark:bg-white/10 gap-1"
    >
      {[
        [Sun, "light", "Light"],
        [Moon, "dark", "Dark"],
      ].map(([Icon, value, label]) => (
        <button
          type="button"
          key={value}
          aria-pressed={ready ? resolvedTheme === value : undefined}
          onClick={() => setTheme(value)}
          className="flex items-center justify-center gap-1.5 rounded-lg px-3 h-9 text-xs font-semibold text-slate-600 dark:text-slate-300 aria-pressed:bg-white aria-pressed:text-violet-700 aria-pressed:shadow-sm dark:aria-pressed:bg-violet-600 dark:aria-pressed:text-white"
        >
          <Icon size={15} />
          {label}
        </button>
      ))}
    </div>
  );
}
