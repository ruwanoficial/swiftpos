export const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function message({
  brand = "Ceylonra",
  title,
  body,
  rows = [],
  url,
  label = "Open Ceylonra",
  footer = "Ceylonra · Sri Lanka",
}) {
  const e = escapeHtml;
  const link = url && /^https:\/\//i.test(url);
  const details = rows.filter(([, v]) => v != null && v !== "");
  const text = [
    brand,
    title,
    body,
    ...details.map(([k, v]) => k + " — " + v),
    link ? label + " " + url : "",
    footer,
  ]
    .filter(Boolean)
    .join("\n\n");
  const html = `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f3f4ee;font-family:Arial,sans-serif;color:#132f2d"><div style="max-width:560px;margin:24px auto;background:white;border-radius:18px;overflow:hidden">
 <div style="padding:24px 28px;background:#103732;color:white;font-size:24px;font-weight:bold;border-bottom:4px solid #ed692c">${e(brand)}</div>
 <div style="padding:28px"><h1 style="font-size:25px;line-height:1.3;margin:0 0 16px">${e(title)}</h1>
 <p style="line-height:1.65;color:#435955">${e(body)}</p>
 ${details.length ? '<table style="width:100%;border-collapse:collapse">' + details.map(([k, v]) => '<tr><th align="left" style="padding:12px 8px;border-bottom:1px solid #e2e9e6;color:#526864">' + e(k) + '</th><td align="right" style="padding:12px 8px;border-bottom:1px solid #e2e9e6;overflow-wrap:anywhere">' + e(v) + "</td></tr>").join("") + "</table>" : ""}
 ${link ? '<p style="margin:28px 0 10px"><a style="display:inline-block;background:#103732;color:white;text-decoration:none;border-radius:9px;padding:14px 22px;font-weight:bold" href="' + e(url) + '">' + e(label) + "</a></p>" : ""}</div>
 <div style="font-size:12px;color:#596e69;padding:18px 28px;background:#e8ede8">${e(footer)}</div></div></body></html>`;
  return {
    subject: (brand + " · " + title).replace(/[\r\n]+/g, " ").slice(0, 180),
    text,
    html,
  };
}
