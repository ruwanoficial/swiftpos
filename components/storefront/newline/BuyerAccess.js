import { useState } from "react";
import { buyerSession } from "./buyerActions";
export default function BuyerAccess({ shopId }) {
  const [mode, set] = useState(""),
    [notice, say] = useState(""),
    [busy, wait] = useState(false);
  async function submit(e) {
    e.preventDefault();
    wait(true);
    try {
      const r = await buyerSession(
        shopId,
        mode,
        Object.fromEntries(new FormData(e.currentTarget)),
      );
      say(r.error || r.message);
      if (r.done) set("");
      else if (!r.error && mode === "recover") set("reset");
    } catch {
      say("Please try again.");
    } finally {
      wait(false);
    }
  }
  return (
    <div style={{ margin: "18px auto", maxWidth: 480 }}>
      {mode ? (
        <form className="fields buyer-order" onSubmit={submit}>
          <label>
            Email
            <input required name="email" type="email" autoComplete="email" />
          </label>
          {mode !== "recover" && (
            <label>
              Email code
              <input
                required
                name="token"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6,10}"
              />
            </label>
          )}
          {mode === "reset" && (
            <label>
              New password
              <input
                required
                type="password"
                name="password"
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
              />
            </label>
          )}
          <button className="primary" disabled={busy}>
            {mode === "verify"
              ? "Confirm email"
              : mode === "recover"
                ? "Send recovery code"
                : "Update password"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              set("");
              say("");
            }}
          >
            Cancel
          </button>
        </form>
      ) : (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 18,
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            className="link"
            onClick={() => {
              set("recover");
              say("");
            }}
          >
            Forgot password?
          </button>
          <button
            type="button"
            className="link"
            onClick={() => {
              set("verify");
              say("");
            }}
          >
            Confirm email
          </button>
        </div>
      )}
      <p role="status">{notice}</p>
    </div>
  );
}
