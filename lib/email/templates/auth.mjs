import { message, otpHtml, buttonHtml } from "./message.mjs";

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
    "Enter this one-time code on the screen where you requested your account change.",
    "",
  ],
].map(([name, title, body, button]) => {
  const code = otpHtml("{{ .Token }}");
  const link = buttonHtml("{{ .ConfirmationURL }}", button);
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
    section: "Account security",
    authAction: action,
    footer:
      "Never share a code or sign-in link. If you didn’t request this, you can ignore this message.",
  });
  return {
    name,
    subject: email.subject,
    html: email.html,
  };
});
