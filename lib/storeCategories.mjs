export const BUSINESS_CATEGORIES = {
  grocery: [
    "Vegetables & Fruits",
    "Dairy & Eggs",
    "Beverages",
    "Cleaning & Household",
    "Snacks & Confectionery",
    "Rice & Grains",
  ],
  pharmacy: [
    "Medicine",
    "Vitamins & Supplements",
    "Baby Care",
    "Personal Care",
    "Medical Devices",
    "Wellness",
  ],
  phone: [
    "Smartphones",
    "Accessories",
    "Laptops & Tablets",
    "Spare Parts",
    "Repairs",
    "Smart Devices",
  ],
  clothing: ["Men", "Women", "Kids", "Footwear", "Accessories", "Sportswear"],
  hardware: [
    "Tools & Equipment",
    "Plumbing",
    "Electrical",
    "Paint & Supplies",
    "Safety",
    "Building Materials",
  ],
  restaurant: [
    "Food",
    "Beverages",
    "Desserts & Bakery",
    "Specials",
    "Combos",
    "Snacks",
  ],
  general: ["General"],
};

export const recommendations = {
  haven: ["General","Essentials","Gifts","Accessories"],
  newline: [
    "Laptops",
    "Desktop PCs",
    "Processors",
    "Motherboards",
    "Graphics Cards",
    "Memory",
    "Storage",
    "Monitors",
    "Accessories",
  ],
  atelier: BUSINESS_CATEGORIES.clothing,
  freshmart: BUSINESS_CATEGORIES.grocery,
  signal: BUSINESS_CATEGORIES.phone,
  carepoint: [
    "Personal Care",
    "Baby Care",
    "Oral Care",
    "Skin Care",
    "First Aid",
    "Wellness",
  ],
  soma: [
    "Skin Care",
    "Hair Care",
    "Body Care",
    "Makeup",
    "Fragrances",
    "Ayurveda",
    "Wellness",
  ],
  torque: [
    "Engine Parts",
    "Brakes",
    "Filters",
    "Suspension",
    "Electrical Parts",
    "Transmission",
    "Tyres & Wheels",
    "Oils & Lubricants",
  ],
};
BUSINESS_CATEGORIES.computer=recommendations.newline
BUSINESS_CATEGORIES.parts=recommendations.torque
BUSINESS_CATEGORIES.wellness=recommendations.soma
const key = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const starterSlug = (name) => "starter-" + slug(name);
const seeds = Object.values(BUSINESS_CATEGORIES).flatMap((names) =>
  names.map((name, index) => [
    name,
    slug(name.replaceAll("&", "and")) + "-" + index,
  ]),
);
export function categoryOptions(rows, id) {
  const names = recommendations[id];
  const wanted = new Set(names.map(key));
  const missing = names.filter(
    (name) =>
      !rows.some(
        (r) => key(r.name) === key(name) || r.slug === starterSlug(name),
      ),
  );
  const matches = rows.filter((r) => wanted.has(key(r.name)));
  const unused = rows.filter(
    (r) =>
      r.is_active &&
      r.show_on_storefront &&
      r.products?.[0]?.count === 0 &&
      !wanted.has(key(r.name)) &&
      !r.image_url &&
      !r.description &&
      (seeds.some(([name, s]) => name === r.name && s === r.slug) ||
        (r.slug === starterSlug(r.name) &&
          Object.values(recommendations).some((group) =>
            group.includes(r.name),
          ))),
  );
  return { missing, matches, unused };
}
// A previously empty category comes back as soon as it contains a public product.
export function visibleCategories(cats, products, hidden) {
  if (!Array.isArray(hidden) || !hidden.length) return cats;
  const excluded = new Set(hidden),
    used = new Set(products.map((p) => p.category_id ?? p.category));
  return cats.filter((c) => !excluded.has(c.id) || used.has(c.id));
}
