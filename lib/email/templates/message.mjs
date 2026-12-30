// Draw the storefront with email-safe cells so even offline clients show it.
const storefrontMark =
  '<table role="presentation" aria-hidden="true" cellpadding="0" cellspacing="0" width="32" style="border-collapse:separate;border-spacing:0">' +
  "<tr>" +
  Array(4)
    .fill(
      '<td width="8" height="14" bgcolor="#193fb9" style="font-size:0;line-height:0;border-radius:2px 2px 5px 5px">&nbsp;</td>',
    )
    .join("") +
  "</tr>" +
  '<tr><td colspan="4" style="padding:2px 2px 0"><table role="presentation" cellpadding="0" cellspacing="0" width="28"><tr><td align="center" height="10" style="border:solid #193fb9;border-width:0 4px 4px;font-size:0;line-height:0"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="11" height="4" bgcolor="#ee5e22" style="font-size:0;line-height:0">&nbsp;</td></tr></table></td></tr></table></td></tr></table>';

const wordmark =
  '<table role="presentation" cellpadding="0" cellspacing="0"><tr><td valign="middle">' +
  storefrontMark +
  '</td><td valign="middle" style="padding-left:10px;font:bold 25px Arial,sans-serif;letter-spacing:-1px;color:#102246">Ceylonra</td></tr></table>';
export const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const https = (value) =>
  typeof value === "string" && /^https:\/\/[^\s]+$/i.test(value);
const e = escapeHtml;
export function buttonHtml(url, label) {
  if (!https(url) && url !== "{{ .ConfirmationURL }}") return "";
  return `<div style="padding-top:26px"><a href="${e(url)}" style="background:#193fb9;border:1px solid #193fb9;border-radius:11px;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none;display:inline-block;line-height:22px;padding:14px 22px">${e(label)} &nbsp; &rarr;</a></div>`;
}
export function otpHtml(code) {
  return `<div style="margin-top:24px;border-radius:16px;background:#193fb9;color:#fff;text-align:center;padding:24px 4px">
 <div style="font: bold 11px/18px Arial,sans-serif;letter-spacing:2px;color:#e3ecff">ONE-TIME CODE</div>
 <div dir="ltr" class="otp" style="font:bold 48px/1.35 'Courier New',monospace;letter-spacing:5px;padding:6px 0 0 5px;white-space:nowrap;user-select:all;color:#fff">${e(code)}</div></div>`;
}
export function message({
  brand = "Ceylonra",
  title,
  body,
  rows = [],
  url,
  label = "Open Ceylonra",
  footer = "Ceylonra · Sri Lanka",
  section = "Account update",
  links = [],
  otp,
  authAction = "",
}) {
  const code = otp;
  const details = rows.filter(([, v]) => v != null && v !== "");
  const actions = links.filter(([, href]) => https(href));
  const text = [
    brand,
    title,
    body,
    code ? "One-time code: " + code : "",
    ...details.map(([k, v]) => k + " — " + v),
    https(url) ? label + " " + url : "",
    ...actions.map(([k, v]) => k + " " + v),
    footer,
  ]
    .filter(Boolean)
    .join("\n\n");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${e(title)}</title>
 <style>@media only screen and (max-width:480px){.pad{padding-left:20px!important;padding-right:20px!important}.otp{font-size:34px!important;letter-spacing:2px!important}.outer{padding:12px 6px!important}h1{font-size:30px!important}}</style></head>
 <body style="margin:0;background:#edf1f8;color:#102246;font-family:Arial,sans-serif">
 <div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${e(body)}</div>
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" class="outer" style="padding:32px 12px">
 <!--[if mso]><table width="580"><tr><td><![endif]-->
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;table-layout:fixed;background:#ffffff;border:1px solid #dce3ef;border-radius:20px;overflow:hidden;overflow-wrap:anywhere;text-align:left">
 <tr><td class="pad" style="padding:24px 36px;background:#fbfaf3;border-bottom:1px solid #e1e5ed;font-weight:bold;font-size:25px;letter-spacing:-1px">${brand === "Ceylonra" ? wordmark : e(brand)}</td></tr>
 <tr><td class="pad" style="padding:34px 36px 36px">
 <div style="font:bold 11px/18px Arial,sans-serif;text-transform:uppercase;color:#193fb9;letter-spacing:1.65px"><span style="color:#ee5e22;font-size:17px">&mdash;</span> &nbsp;${e(section)}</div>
 <h1 style="font: bold 36px/1.14 Georgia,serif;letter-spacing:-1px;margin:12px 0 14px;color:#102246">${e(title)}</h1>
 <p style="font:16px/1.6 Arial,sans-serif;color:#40506b;margin:0">${e(body)}</p>
 ${code ? otpHtml(code) : ""}${authAction}
 ${details.length ? `<table width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;margin-top:20px;border-top:2px solid #102246;font:14px/1.5 Arial,sans-serif">${details.map(([k, v]) => `<tr><th scope="row" align="left" style="padding:13px 6px 13px 0;color:#455675;font-weight:normal;border-bottom:1px solid #dde3ee">${e(k)}</th><td align="right" style="padding:13px 0;font-weight:bold;color:#102246;border-bottom:1px solid #dde3ee">${e(v)}</td></tr>`).join("")}</table>` : ""}
 ${buttonHtml(url, label)}
 ${actions.map(([k, v]) => `<div style="margin-top:16px"><a style="font:bold 15px/1.5 Arial,sans-serif;color:#193fb9" href="${e(v)}">${e(k)}</a></div>`).join("")}
 </td></tr>
 <tr><td class="pad" style="background:#102246;padding:22px 36px;color:#e0e8fd;font:13px/1.6 Arial,sans-serif">${e(footer)}<div style="margin-top:10px"><a href="https://ceylonra.com" style="color:#ffffff;font-weight:bold;text-decoration:none">ceylonra<span style="color:#ff8850">.</span>com</a></div></td></tr>
 </table><!--[if mso]></td></tr></table><![endif]-->
 </td></tr></table></body></html>`;
  return {
    subject: (brand + " · " + title).replace(/[\r\n]+/g, " ").slice(0, 180),
    html,
    text,
  };
}
