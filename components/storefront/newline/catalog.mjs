export const destinations = {
  home: "Home",
  products: "Shop all",
  deals: "Deals",
  repairs: "Repairs",
  brands: "Brands",
  delivery: "Delivery",
  about: "About us",
  contact: "Contact",
  business: "Business sales",
  faq: "FAQs",
  returns: "Returns & warranty",
  terms: "Terms of service",
  privacy: "Privacy policy",
  wishlist: "Wishlist",
};
export const defaultMenu = Object.entries(destinations)
  .slice(0, 8)
  .map(([target, label]) => ({ target, label }));
export function resolveTarget(target, categories) {
  if (target === "home") return "";
  if (Object.hasOwn(destinations, target)) return target;
  const category = categories.find((c) => "category:" + c.id === target);
  return category ? "category/" + encodeURIComponent(category.slug) : null;
}
export function collections(products, available, limit = 4) {
  const stock = products.filter(available);
  const picks = stock.filter((p) => p.featured);
  return {
    picks: (picks.length ? picks : stock).slice(0, limit),
    latest: products.slice(0, limit),
  };
}
export const editions = [
  {
    id: "newline",
    name: "Newline",
    color: "#63CEFF",
    image: "laptop",
    detail: "Electronics, repairs and business quotes",
  },
  {
    id: "studio",
    name: "Studio",
    color: "#F9B980",
    image: "office",
    detail: "Wide editorial banners and a horizontal category strip",
  },
  {
    id: "pulse",
    name: "Pulse",
    color: "#81EBC6",
    image: "hero",
    detail: "Compact product grid with promotions first",
  },
];

export const blocks = {
  guidance: "Buying advice",
  picks: "Our picks",
  repairs: "Computer repairs",
  promos: "Promotions",
  latest: "New arrivals",
  business: "Business sales",
  feedback: "Reviews",
  brandStrip: "Brand strip",
};
export function blockOrder(nl) {
  const order = Array.isArray(nl.order)
    ? nl.order
    : nl.edition === "pulse"
      ? ["promos", "latest", "picks"]
      : [];
  return [...new Set([...order, ...Object.keys(blocks)])].filter((k) =>
    Object.hasOwn(blocks, k),
  );
}
