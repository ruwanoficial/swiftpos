import {
  PLATFORM_HOST,
  normalizeDomainInput,
  domainError,
} from "@/lib/utils/domains.mjs";
export function baseUrl(shop) {
  const domain = normalizeDomainInput(shop.storefront_custom_domain);
  return domain && !domainError(domain, "")
    ? "https://" + domain
    : "https://" + PLATFORM_HOST + "/store/" + encodeURIComponent(shop.slug);
}
