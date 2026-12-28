import { PLATFORM_URL } from "@/lib/utils/domains.mjs";
export default function sitemap() {
  const base = PLATFORM_URL;

  return [
    { url: base,              changeFrequency: "weekly",  priority: 1 },
    { url: `${base}/hardware`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/about`,   changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/register`,changeFrequency: "yearly",  priority: 0.9 },
    { url: `${base}/login`,   changeFrequency: "yearly",  priority: 0.5 },
  ];
}
