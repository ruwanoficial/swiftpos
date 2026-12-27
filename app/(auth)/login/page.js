"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, Zap, ArrowRight } from "lucide-react";
import {
  loginWithPassword,
  loginWithMagicLink,
  resendConfirmation,
} from "./actions";

export default function LoginPage() {
  const [mode, setMode] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [canResend, setCanResend] = useState(false);
  const [magicSent, setMagicSent] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("link") === "expired")
      setError(
        "This link expired or was opened in a different browser. Request a new link and open it in the same browser.",
      );
  }, []);
  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const formData = new FormData(e.target);
    const action = mode === "password" ? loginWithPassword : loginWithMagicLink;
    const result = await action(formData);
    setCanResend(!!result?.unconfirmed);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    } else if (result?.success) {
      setMagicSent(true);
      setLoading(false);
    }
  }

  if (magicSent) {
    return (
      <div className="text-center">
        <div className="w-16 h-16 bg-violet-100 dark:bg-violet-500/20 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <Mail className="w-8 h-8 text-violet-600 dark:text-violet-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Check your inbox
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
          Open the link in your email in this browser to continue.
        </p>
        <button
          onClick={() => setMagicSent(false)}
          className="text-sm text-violet-600 dark:text-violet-400 hover:underline font-medium"
        >
          ← Back to login
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1.5 text-sm">
          Sign in to your SwiftPOS account
        </p>
      </div>

      {/* Mode tabs */}
      <div className="flex p-1 bg-gray-100 dark:bg-white/5 rounded-xl mb-6">
        <button
          onClick={() => {
            setMode("password");
            setError(null);
          }}
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${mode === "password" ? "bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-sm" : "text-gray-500 dark:text-gray-400"}`}
        >
          Password
        </button>
        <button
          onClick={() => {
            setMode("magic");
            setError(null);
          }}
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${mode === "magic" ? "bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-sm" : "text-gray-500 dark:text-gray-400"}`}
        >
          <Zap className="w-3.5 h-3.5" /> Magic link
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Email address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-shadow"
            />
          </div>
        </div>

        {/* Password */}
        {mode === "password" && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-violet-600 dark:text-violet-400 hover:underline font-medium"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full h-11 pl-10 pr-10 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-shadow"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 text-sm px-4 py-3 rounded-xl">
            <span className="w-4 h-4 shrink-0 text-red-500">✕</span>
            {error}
          </div>
        )}

        {error && canResend && mode === "password" && (
          <button
            type="button"
            disabled={loading}
            className="text-sm font-semibold text-violet-600"
            onClick={async (e) => {
              const form = new FormData(e.currentTarget.form);
              setLoading(true);
              try {
                const result = await resendConfirmation(form);
                if (result.error) setError(result.error);
                else setMagicSent(true);
              } finally {
                setLoading(false);
              }
            }}
          >
            Resend confirmation email
          </button>
        )}
        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
        >
          {loading ? (
            <svg
              className="w-4 h-4 animate-spin"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          ) : (
            <>
              {mode === "password" ? "Sign in" : "Send magic link"}
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="text-violet-600 dark:text-violet-400 font-semibold hover:underline"
        >
          Start free trial
        </Link>
      </p>
    </div>
  );
}
