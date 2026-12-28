export const art = "/themes/signal/";
export const defaults = {
  title: "Meet your next phone.",
  intro:
    "Explore new models, compare specs and find the storage that fits your day.",
  tag: "The mobile collection",
  cta: "Shop all devices",
  title2: "Turn up the detail.",
  intro2: "Find the right pair for calls, commutes and everything in between.",
  cta2: "Explore audio",
  tag2: "Wireless audio",
  promo: "Pocket-sized sound",
  promo2: "On your wrist",
  help: "Which phone suits you?",
  body: "Tell us your budget and what matters most. We can help you compare cameras, battery life and storage.",
  featured: "Staff picks",
  latest: "Just landed",
  footer: "Phones, wearables and everyday accessories.",
};
export const pages = {
  products: "Shop all",
  deals: "Offers",
  wishlist: "Saved",
  about: "About",
  delivery: "Delivery",
  returns: "Returns",
  faq: "FAQs",
  contact: "Contact",
  account: "My account",
  privacy: "Privacy",
  terms: "Terms",
  cart: "Cart",
  brands: "Brands",
};
export function signalSamples(shop, editor = false) {
  const categories = ["Smartphones", "Audio", "Watches"].map((name, i) => ({
    name,
    id: "sample-" + i,
    slug: "sample-" + i,
  }));
  const brands = ["Orbit", "Vela"].map((name, i) => ({
    name,
    id: "demo-" + i,
  }));
  const products = [
    [
      "ice",
      "Orbit S Pro",
      0,
      159900,
      179900,
      "Ice blue",
      "6.7 in OLED",
      "5000 mAh",
    ],
    ["peach", "Vela Air", 0, 119900, 0, "Apricot", "6.3 in OLED", "4400 mAh"],
    ["buds", "Orbit Pods", 1, 15900, 19900, "White"],
    ["watch", "Vela Sport", 2, 29900, 0, "Orange", "1.8 in OLED"],
    [
      "black",
      "Orbit Mini",
      0,
      89900,
      99000,
      "Graphite",
      "6.1 in LCD",
      "4100 mAh",
    ],
    ["phones", "Vela Studio", 1, 24900, 0, "Black"],
  ].map(([key, name, c, amount, was, color, screen, battery], i) => {
    const id = "sample-" + key,
      pricing = {
        max: 1,
        price: shop.prices ? amount : null,
        old: shop.prices ? was : null,
      };
    return {
      id,
      name,
      slug: id,
      images: [art + key + ".webp"],
      category: categories[c].id,
      brand: brands[i % 2].id,
      featured: i < 4,
      description: [
        "Colour: " + color,
        screen && "Display: " + screen,
        battery && "Battery: " + battery,
      ]
        .filter(Boolean)
        .join("\n"),
      ...pricing,
      variants: c
        ? []
        : [128, 256].map((n, j) => ({
            ...pricing,
            id: id + n,
            name: color + " / " + n + " GB",
            price: shop.prices ? amount + j * 15000 : null,
            old: j ? null : pricing.old,
          })),
    };
  });
  const signal = { ...shop.ts.signal };
  if (editor && !signal.reviews)
    signal.reviews =
      "Sample customer | The side-by-side comparison made choosing storage easy.";
  return {
    categories,
    products,
    brands,
    shop: { ...shop, sample: true, orders: false, ts: { ...shop.ts, signal } },
  };
}
