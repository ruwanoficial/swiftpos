"use client";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function UpdatePassword() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = form.get("password");
    if (password !== form.get("repeat"))
      return setError("The passwords don’t match.");
    setBusy(true);
    setError("");
    try {
      const client = createClient();
      const { error } = await client.auth.updateUser({ password });
      if (error) {
        setError(error.message);
        return;
      }
      window.location.replace("/dashboard");
    } catch {
      setError("Could not update your password. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="space-y-5 text-slate-900 dark:text-white"
      onSubmit={submit}
    >
      <h1 className="text-2xl font-bold">Set a new password</h1>
      <p className="text-sm text-slate-500">Use at least eight characters.</p>
      {["password", "repeat"].map((name) => (
        <label key={name} className="block text-sm">
          {name === "password" ? "New password" : "Confirm password"}
          <input
            className="mt-2 block w-full rounded-xl border border-slate-400/30 px-4 py-3"
            type="password"
            name={name}
            autoComplete="new-password"
            required
            minLength={8}
          />
        </label>
      ))}
      {error && (
        <p role="alert" className="text-rose-500">
          {error}
        </p>
      )}
      <button
        disabled={busy}
        className="w-full rounded-xl bg-violet-600 p-3 font-semibold text-white"
      >
        {busy ? "Saving…" : "Save and continue"}
      </button>
      <Link href="/dashboard" className="block text-center text-sm">
        Cancel
      </Link>
    </form>
  );
}
