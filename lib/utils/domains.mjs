export const PLATFORM_HOST = "ceylonra.com";
export const MARKETING_ORIGIN = "https://www." + PLATFORM_HOST;
export const PLATFORM_URL = "https://" + PLATFORM_HOST;

export function normalizeDomainInput(value) {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split(/[/?#]/)[0]
    .replace(/:\d+$/, "")
    .replace(/\.$/, "");
}

// Don't send empty or unchanged domain fields to older shops. An explicit
// removal of a previously configured domain still needs a database NULL.
export function domainPatch(shop, store, pos) {
  const patch = {};
  for (const [key, value] of Object.entries({
    storefront_custom_domain: store,
    pos_custom_domain: pos,
  })) {
    const host = normalizeDomainInput(value);
    if (host !== (shop[key] ?? "")) patch[key] = host || null;
  }
  return patch;
}

export function domainError(store, pos) {
  const names = [store, pos].map(normalizeDomainInput);
  for (const [i, name] of names.entries()) {
    if (![store, pos][i]?.trim()) continue;
    if (
      name.length > 253 ||
      !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(name)
    )
      return "Enter a valid domain such as example.lk or pos.example.lk.";
    if (
      name.endsWith(".vercel.app") ||
      [PLATFORM_HOST, process.env.NEXT_PUBLIC_APP_DOMAIN, process.env.NEXT_PUBLIC_APP_URL]
        .map(normalizeDomainInput)
        .some((host) => host && (name === host || name.endsWith("." + host)))
    )
      return "Use your shop’s own domain. Ceylonra hostnames are reserved.";
  }
  if (
    names[0] &&
    names[0].replace(/^www\./, "") === names[1].replace(/^www\./, "")
  )
    return "The shop website uses both the root and www addresses. Use a separate POS domain such as pos.example.lk.";
  return null;
}
