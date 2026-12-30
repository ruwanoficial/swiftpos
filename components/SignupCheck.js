"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { requestSignupCode } from "@/app/(auth)/register/requestCode";

const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
export default function SignupCheck({ email, shopId = null, onReady }) {
  const [ready, setReady] = useState(false),
    [token, setToken] = useState(""),
    [securityError, securityWarn] = useState(""),
    [error, warn] = useState("");
  const [busy, wait] = useState(false),
    [nonce, setNonce] = useState(""),
    [seconds, count] = useState(0);
  const widget = useRef(null),
    target = useRef(null);
  const challenge = !shopId && (!nonce || seconds === 0);
  useEffect(() => {
    if (!seconds) return;
    const timer = setTimeout(() => count((n) => Math.max(0, n - 1)), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);
  useEffect(() => {
    if (!challenge || !ready || !sitekey || !target.current) return;
    const ts = window.turnstile;
    widget.current = ts.render(target.current, {
      sitekey,
      action: "shop_signup",
      size: "flexible",
      appearance: "interaction-only",
      callback: (value) => {
        setToken(value);
        securityWarn("");
      },
      "expired-callback": () => setToken(""),
      "error-callback": () => {
        setToken("");
        securityWarn("Security check interrupted. Please retry.");
        return true;
      },
    });
    return () => {
      ts.remove(widget.current);
      widget.current = null;
      setToken("");
    };
  }, [challenge, ready]);
  async function send(e) {
    const form = e.currentTarget.form;
    const address = email || form.elements.namedItem("email")?.value;
    if (
      !email &&
      (!form.elements.namedItem("email").reportValidity() ||
        !form.elements.namedItem("password").reportValidity())
    )
      return;
    let sent = false;
    wait(true);
    warn("");
    try {
      const result = await requestSignupCode(address, shopId, token);
      if (result.error) {
        warn(result.error);
        return;
      }
      sent = true;
      setNonce(result.nonce);
      count(60);
      onReady(true);
    } catch {
      warn("Unable to connect. Please try again.");
    } finally {
      wait(false);
      if (!sent && widget.current != null) {
        setToken("");
        window.turnstile.reset(widget.current);
      }
    }
  }
  return (
    <div className="space-y-3 text-sm" style={{ minWidth: 0 }}>
      {nonce ? (
        <>
          <input type="hidden" name="signupNonce" value={nonce} />
          <label>
            Verification code
            <input
              key={nonce}
              name="signupCode"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="000000"
              className="w-full rounded-xl border p-3 text-center tracking-[.35em] text-xl"
            />
          </label>
          <p role="status">
            Check {email || "your inbox"} for a six-digit code. It expires in 10
            minutes.
          </p>
        </>
      ) : (
        <p>
          {shopId
            ? "Verify your email to create your account."
            : "Verify your email first. Your trial starts only after you confirm the code."}
        </p>
      )}
      {!shopId && sitekey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          onReady={() => setReady(true)}
          onError={() =>
            securityWarn(
              "Could not load the security check. Allow Cloudflare and reload.",
            )
          }
        />
      )}
      {challenge && <div ref={target} />}
      {challenge && !sitekey && (
        <p role="alert">
          Registration is temporarily unavailable. Please contact Ceylonra.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {challenge && securityError && <p role="alert">{securityError}</p>}
      {challenge && sitekey && !token && securityError && (
        <button
          type="button"
          onClick={() =>
            widget.current != null
              ? window.turnstile.reset(widget.current)
              : location.reload()
          }
        >
          Retry security check
        </button>
      )}
      <button
        type="button"
        disabled={busy || seconds > 0 || (!shopId && !token)}
        onClick={send}
        className={
          nonce
            ? "link text-sm underline disabled:opacity-60"
            : "primary w-full rounded-xl bg-blue-600 text-white py-3 font-semibold disabled:opacity-60"
        }
      >
        {busy
          ? "Sending…"
          : seconds
            ? "Resend in " + seconds + "s"
            : nonce
              ? "Resend code"
              : !shopId && !token
                ? "Checking your browser…"
                : "Send verification code"}
      </button>
    </div>
  );
}
