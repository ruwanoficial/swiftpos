export default function sitemap() {
  const base = "https://swiftpos.lk";
  const now = new Date();

  return [
    { url: base,              lastModified: now, changeFrequency: "weekly",  priority: 1 },
    { url: `${base}/hardware`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/about`,   lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/register`,lastModified: now, changeFrequency: "yearly",  priority: 0.9 },
    { url: `${base}/login`,   lastModified: now, changeFrequency: "yearly",  priority: 0.5 },
  ];
}
