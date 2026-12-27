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
  const style = receipt
    ? 'style="display:block;margin:0 auto 8px;max-width:80%;max-height:72px;object-fit:contain"'
    : 'class="shop-logo"';
  return `<img src="${src}" alt="" ${style}>`;
}

export function printWhenReady(win) {
  const images = Array.from(win.document.images);
  Promise.all(images.map((image) => image.decode().catch(() => {}))).then(
    () => {
      if (!win.closed) win.print();
    },
  );
}
