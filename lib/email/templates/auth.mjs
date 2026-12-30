import { message } from "./message.mjs";

export const authTemplates = [
  [
    "Confirm signup",
    "Confirm your email",
    "Verify this email address to finish setting up your account.",
    "Confirm my email",
  ],
  [
    "Magic link",
    "Your secure sign-in link",
    "Use this one-time link in the browser where you requested it.",
    "Sign in",
  ],
  [
    "Reset password",
    "Reset your password",
    "Choose a new password to regain access to your account.",
    "Choose a password",
  ],
  [
    "Invite user",
    "You’re invited to Ceylonra",
    "Accept your invitation to join your team.",
    "Accept invitation",
  ],
  [
    "Change email address",
    "Verify your new address",
    "Confirm this change to your account email.",
    "Confirm change",
  ],
  [
    "Reauthentication",
    "Confirm it’s you",
    "Enter this code to continue your account update.",
    "",
  ],
].map(([name, title, body, button]) => {
  const code =
    '<p style="background:#f4f3ed;color:#103732;text-align:center;padding:20px;font-size:26px;letter-spacing:5px;font-weight:bold">{{ .Token }}</p>';
  const link =
    '<a href="{{ .ConfirmationURL }}" style="display:inline-block;background:#103732;color:#fff;padding:14px 22px;border-radius:9px;text-decoration:none;font-weight:700">' +
    button +
    "</a>";
  const buyer = name === "Confirm signup" || name === "Reset password";
  const action = buyer
    ? '{{ if eq .RedirectTo "https://ceylonra.com/auth/buyer" }}<p>Return to the shop and enter this one-time code under ' +
      (name === "Confirm signup" ? "Confirm email" : "Forgot password") +
      ".</p>" +
      code +
      "{{ else }}" +
      link +
      "{{ end }}"
    : button
      ? link
      : code;
  const email = message({
    title,
    body,
    footer:
      "Never share a code or sign-in link. If you didn’t request this, you can ignore this message.",
  });
  return {
    name,
    subject: email.subject,
    html: email.html.replace("</p>", "</p>" + action),
  };
});
