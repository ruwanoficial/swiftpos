/**
 * Merge class names — lightweight alternative to clsx/tailwind-merge
 * for simple use cases.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}
