import { MARKETING_ORIGIN } from "@/lib/utils/domains.mjs";
export default function sitemap() {
  const base = MARKETING_ORIGIN;

  return [
    { url: base,              changeFrequency: "weekly",  priority: 1 },
    { url: `${base}/hardware`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/about`,   changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.6 },
  ];
}
