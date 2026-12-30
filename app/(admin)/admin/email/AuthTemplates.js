"use client";
import { useState } from "react";
import { authTemplates } from "@/lib/email/templates/auth.mjs";
export default function AuthTemplates() {
  const [choice, set] = useState(0),
    [feedback, say] = useState("");
  const [buyer, showBuyer] = useState(false);
  const item = authTemplates[choice];
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
      say("Copied");
    } catch {
      say("Select and copy the text manually.");
    }
  }
  return (
    <section className="p-6 space-y-4 rounded-2xl border border-white/10">
      <h2 className="text-lg font-semibold">Supabase email templates</h2>
      <p className="text-sm text-slate-300">
        In Supabase Authentication, set custom SMTP to smtp.resend.com, port
        465, username resend and a Resend sending key as the password. Use a
        verified sender and disable link tracking. Add the redirect addresses
        above. Paste each subject and HTML into its matching template and save.
      </p>
      <select
        aria-label="Template"
        className="p-2 rounded-lg bg-zinc-900"
        value={choice}
        onChange={(e) => {
          set(Number(e.target.value));
          say("");
        }}
      >
        {authTemplates.map((t, i) => (
          <option value={i} key={t.name}>
            {t.name}
          </option>
        ))}
      </select>
      <p>{item.subject}</p>
      {item.html.includes("{{ if") && (
        <label className="block text-sm">
          <input
            type="checkbox"
            checked={buyer}
            onChange={(e) => showBuyer(e.target.checked)}
          />{" "}
          Preview shop buyer code
        </label>
      )}
      <iframe
        className="rounded-xl w-full h-[560px] bg-white"
        sandbox=""
        title="Email preview"
        srcDoc={item.html
          .replace(
            /{{ if [^}]+}}([\s\S]*?){{ else }}([\s\S]*?){{ end }}/,
            buyer ? "$1" : "$2",
          )
          .replace("{{ .ConfirmationURL }}", "#")
          .replace("{{ .Token }}", "123456")}
      />
      <div className="flex flex-wrap gap-4">
        <button className="text-sky-300" onClick={() => copy(item.subject)}>
          Copy subject
        </button>
        <button className="text-sky-300" onClick={() => copy(item.html)}>
          Copy HTML
        </button>
        <span role="status">{feedback}</span>
      </div>
      <details>
        <summary>View HTML</summary>
        <textarea readOnly value={item.html} className="w-full h-44 text-xs" />
      </details>
      <p className="text-sm text-slate-400">
        Shop buyers use codes for registration and recovery. Shop staff receive
        links. Changing these previews here does not configure Supabase.
      </p>
    </section>
  );
}
