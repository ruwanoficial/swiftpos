export const art = "/themes/haven/hero.svg";
export const defaults = {
  tag: "Explore the catalogue",
  title: "Everything in one place.",
  intro: "Browse by department, check availability and save items for later.",
  cta: "Browse all products",
  tag2: "Latest updates",
  title2: "What’s new in store?",
  intro2: "See the latest additions to our range and save products for later.",
  cta2: "Browse new arrivals",
  collections: "Departments",
  featured: "Featured products",
  latest: "New arrivals",
  promo: "Current offers",
  promo2: "Browse all departments",
  help: "Looking for something specific?",
  body: "Tell us what you need. We can check availability, compare options or send a closer photo.",
  footer:
    "Browse our range online and get in touch for personal help choosing the right item.",
  note: "Ask us about availability, product options or a closer photo before you order.",
  visit: "Visit our shop",
  voices: "From our customers",
  budgetHeading: "Shop by budget",
};
export function havenSamples(shop, editor = false) {
  const categories = [
    "Electronics",
    "Food & drink",
    "Auto supplies",
    "Clothing",
    "Bags & accessories",
    "Office equipment",
  ].map((name, i) => ({ name, id: "haven-" + i, slug: "haven-" + i }));
  const products = [
    ["freshmart/tea", "Ceylon tea", 1, 1250],
    ["torque/filter", "Replacement filter", 2, 1800],
    ["signal/watch", "Smart watch", 0, 8750],
    ["atelier/shirt", "Cotton shirt", 3, 3200],
    ["signal/buds", "Wireless earbuds", 0, 6400],
    ["newline/laptop", "Office laptop", 5, 148500],
    ["atelier/bag", "Carry bag", 4, 4600],
    ["torque/plug", "Spark plug", 2, 1950],
    ["freshmart/breakfast", "Breakfast selection", 1, 1150],
    ["atelier/trousers", "Everyday trousers", 3, 3600],
  ].map(([path, name, group, cost], i) => ({
    id: "sample-" + i,
    slug: "sample-" + i,
    name,
    category: categories[group].id,
    featured: i >= 4,
    images: ["/themes/" + path + ".webp"],
    price: shop.prices ? cost : null,
    old: shop.prices && i % 3 === 0 ? cost + 500 : null,
    description:
      "Sample listing for " +
      name +
      ". Add your inventory to replace these examples.",
    max: 1,
    variants: [],
  }));
  const haven = { ...shop.ts.haven };
  if (editor && !haven.reviews)
    haven.reviews =
      "Sample review | I found what I needed and checked availability with the shop before visiting.";
  return {
    categories,
    products,
    brands: [],
    shop: { ...shop, sample: true, orders: false, ts: { ...shop.ts, haven } },
  };
}
