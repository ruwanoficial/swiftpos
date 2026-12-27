export const art = "/themes/carepoint/";
const shelf = [
  [
    "skin",
    "Skin care",
    "Daily face wash",
    "Aqua Grove",
    1650,
    1950,
    "150 ml",
    "250 ml",
  ],
  ["oral", "Oral care", "Soft toothbrush duo", "Kindwell", 720, 0, "Twin pack"],
  [
    "kit",
    "First aid",
    "Travel essentials pouch",
    "Dayfold",
    2400,
    2700,
    "Lilac",
  ],
  ["baby", "Baby care", "Baby lotion", "Little Sun", 1250, 0, "200 ml"],
  ["eye", "Eye care", "Round glasses & case", "Dayfold", 3850, 0, "Walnut"],
  [
    "hair",
    "Hair care",
    "Orange blossom shampoo",
    "Aqua Grove",
    1480,
    0,
    "250 ml",
    "400 ml",
  ],
];
export function careSamples(shop, editor = false) {
  const categories = [],
    brands = [],
    carepoint = { ...shop.ts.carepoint };
  const products = shelf.map(
    ([key, department, name, brand, price, old, ...packs], i) => {
      const id = "sample-" + key,
        src = art + key + ".webp";
      categories.push({ id, slug: id, name: department, image_url: src });
      if (!brands.some((b) => b.id === brand))
        brands.push({ id: brand, name: brand });
      const variants = packs.map((pack, n) => ({
        id: id + "-" + n,
        name: pack,
        max: 1,
        price: shop.prices ? price + n * 480 : null,
        old: shop.prices && old ? old + n * 480 : null,
      }));
      return {
        ...variants[0],
        id,
        name,
        slug: id,
        category: id,
        brand,
        featured: i < 4,
        images: [src],
        variants,
        description:
          "This is an example of a product listing. Your product photo, pack options and description will appear here.",
      };
    },
  );
  if (editor && !carepoint.reviews)
    carepoint.reviews =
      "Sample review · Editor only | I found what I needed and checked the opening hours before leaving home.";
  return {
    shop: {
      ...shop,
      orders: false,
      sample: true,
      ts: { ...shop.ts, carepoint },
    },
    products,
    categories,
    brands,
  };
}
export function careRange(settings, categories, products, brands) {
  const cats = categories.filter((c) => settings?.departments?.[c.id] === true);
  const ids = new Set(cats.map((c) => c.id));
  const list = products.filter((p) => ids.has(p.category));
  const available = new Set(list.map((p) => p.brand));
  return {
    categories: cats,
    products: list,
    brands: brands.filter((b) => available.has(b.id)),
  };
}
export function carePreview(shop, data) {
  if (data.empty && shop.ts.carepoint?.samples !== false)
    return careSamples(shop, true);
  return {
    shop: { ...shop, orders: false },
    ...careRange(
      shop.ts.carepoint,
      data.categories,
      data.products,
      data.brands,
    ),
  };
}
export const defaults = {
  headline: "Everyday care, close to home.",
  intro:
    "Explore our shelves, check availability and plan your visit to the pharmacy.",
  secondTitle: "A little planning before you visit.",
  secondCopy:
    "Keep your essentials together in a personal list. Open it at the counter when you arrive.",
  careTitle: "Have a question for the pharmacist?",
  careCopy:
    "Call ahead or visit the pharmacy to discuss medicines and prescriptions privately.",
  promo1Title: "Your daily skin routine",
  promo1Text: "Browse cleansers and personal care essentials.",
  promo2Title: "Pack for the weekend",
  promo2Text: "Make a list of the little things you take on every trip.",
  featured: "Everyday essentials",
  latest: "New on our shelves",
  offers: "In-store offers",
  about:
    "We’re a local pharmacy. Explore everyday essentials online and visit us in person for help at the counter.",
  faq: "Can I order online? | This catalogue helps you plan a visit. Purchases are made at the pharmacy.\nHow can I check availability? | Contact the pharmacy before travelling. Stock may change throughout the day.\nCan I send my prescription here? | This website does not collect prescriptions. Please speak directly with the pharmacist.",
  privacy:
    "Your list stores product selections in this browser tab. Clear your list when using a shared device. Please do not send medical records or prescription photos through general contact channels.",
  terms:
    "This catalogue is for planning an in-store visit. Prices and availability can change. Check with our team at the counter before purchasing.",
  returns:
    "Contact the pharmacy with your receipt and product details before returning an item. Our team will explain the applicable store policy.",
  footer:
    "Browse everyday essentials and get in touch with your local pharmacy.",
  services:
    "Product availability | Check the catalogue or call ahead before you visit.\nPrescription enquiries | Talk with the pharmacist in person about your prescription.\nPlan your visit | Save a list of the products you want to find in store.",
};
export const pages = {
  products: "Catalogue",
  deals: "Offers",
  brands: "Brands",
  about: "About us",
  contact: "Visit us",
  faq: "FAQs",
  returns: "Returns",
  privacy: "Privacy policy",
  terms: "Terms of use",
  wishlist: "My list",
};
export const pairs = (text) =>
  (text || "")
    .split("\n")
    .map((line) => line.split("|").map((t) => t.trim()))
    .filter(([heading, body]) => heading && body);
