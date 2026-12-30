import { message } from "./message.mjs";
export function welcomeEmail({
  firstName,
  shopName,
  trialDays,
  dashboardUrl,
  storefrontUrl,
}) {
  const base = new URL(dashboardUrl).origin;
  return message({
    section: "Getting started",
    title: "Welcome to Ceylonra",
    body:
      "Hi " +
      firstName +
      ", your " +
      trialDays +
      "-day trial for " +
      shopName +
      " is live. Start by adding a product. Your stock updates as you sell in the shop and online.",
    url: dashboardUrl,
    label: "Open my dashboard",
    links: [
      ["01   Add your first product", base + "/products/new"],
      ["02   Set up your shop", base + "/settings"],
      ["03   Open the POS terminal", base + "/pos"],
      ["View your storefront", storefrontUrl],
    ],
  });
}
