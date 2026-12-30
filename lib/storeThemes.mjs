export function themeArt(id) {
  if (id === "haven") return "/themes/haven/hero.svg";
  return (
    "/themes/" +
    id +
    "/" +
    ({ atelier: "cover", freshmart: "market", carepoint: "counter" }[id] ||
      "hero") +
    ".webp"
  );
}
export const STOREFRONT_THEMES = [
  {
    id: "haven",
    name: "Haven",
    desc: "General retail, hardware, food, electronics and more",
  },
  {
    id: "torque",
    name: "Torque",
    desc: "Automotive spare parts and accessories",
  },
  { id: "soma", name: "Soma", desc: "Wellness, cosmetics and Ayurveda" },
  {
    id: "signal",
    name: "Signal",
    desc: "Mobile phones, wearables and accessories",
  },
  {
    id: "carepoint",
    name: "CarePoint",
    desc: "Pharmacy, personal care and in-store enquiries",
  },
  {
    id: "freshmart",
    name: "FreshMart",
    desc: "Groceries, shopping lists and optional store pickup",
  },
  { id: "atelier", name: "Atelier", desc: "Fashion, footwear and accessories" },
  {
    id: "newline",
    name: "PC Mart",
    desc: "Electronics, repairs and business quotes",
  },
];

export const shopDesigns = {
  grocery: "freshmart",
  pharmacy: "carepoint",
  phone: "signal",
  clothing: "atelier",
  computer: "newline",
  parts: "torque",
  wellness: "soma",
  hardware: "haven",
  restaurant: "haven",
  general: "haven",
};
export function initialStorefront(type, selection) {
  if (!Object.hasOwn(shopDesigns, type)) return null;
  const id = selection || shopDesigns[type];
  if (!STOREFRONT_THEMES.some((t) => t.id === id)) return null;
  return {
    storefront_theme: "newline",
    storefront_enabled: true,
    storefront_allow_orders: false,
    theme_settings: {
      template: id,
      [id]: {},
      hero: {},
      contact: {},
      about: { enabled: true },
      sections: {
        show_featured: true,
        show_categories: true,
        show_new_arrivals: true,
      },
    },
  };
}
