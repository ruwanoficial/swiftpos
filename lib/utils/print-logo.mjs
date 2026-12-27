export function logoWidth(settings, receipt = false) {
  const key = receipt ? "receipt_logo_mm" : "invoice_logo_mm";
  const value = Number(settings?.[key]);
  return Number.isFinite(value) && value > 0
    ? Math.max(8, Math.min(40, Math.round(value)))
    : receipt ? 16 : 12;
}

export function logoStyle(settings, receipt = false) {
  const width = logoWidth(settings, receipt) + "mm";
  return { width, maxWidth: "100%", height: "auto", maxHeight: width, objectFit: "contain" };
}

export function printLogo(shop, receipt = false) {
  if (!shop?.logo_url || (receipt && shop.receipt_show_logo === false))
    return "";
  let url;
  try {
    url = new URL(shop.logo_url);
  } catch {
    return "";
  }
  if (!["https:", "http:"].includes(url.protocol)) return "";
  const src = url.href.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  const width = logoWidth(shop.pos_settings, receipt);
  const align = receipt ? "margin:0 auto 8px" : "margin-bottom:8px";
  return `<img src="${src}" alt="" class="shop-logo" style="display:block;${align};width:${width}mm;max-width:100%;height:auto;max-height:${width}mm;object-fit:contain">`;
}

export function printWhenReady(win) {
  const images = Array.from(win.document.images);
  Promise.all(images.map((image) => image.decode().catch(() => {}))).then(
    () => {
      if (!win.closed) win.print();
    },
  );
}
