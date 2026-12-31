export const pages = {
  "/": "Homepage",
  "/hardware": "Hardware",
  "/about": "About",
  "/contact": "Contact",
  "/register": "Registration",
};
export const sources = ["Direct", "Search", "Social", "Referral", "Internal"];
export function sourceOf(ref) {
  if (!ref) return "Direct";
  try {
    const host = new URL(ref).hostname;
    if (/(^|\.)ceylonra\.com$/.test(host)) return "Internal";
    if (/(^|\.)(google|bing|duckduckgo|yahoo)\./.test(host)) return "Search";
    if (
      /(^|\.)(facebook|instagram|linkedin|twitter|tiktok|x|youtube|whatsapp|t)\./.test(
        host,
      )
    )
      return "Social";
  } catch {}
  return "Referral";
}
export function localDay(time = Date.now()) {
  return new Date(time + 19800000).toISOString().slice(0, 10);
}
