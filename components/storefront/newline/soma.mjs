export const art = "/themes/soma/";
export const defaults = {
  tag: "The botanical collection",
  title: "Beauty in bloom",
  intro:
    "A little time for yourself, with botanical skincare, colour and Ayurvedic care.",
  cta: "Explore the collection",
  tag2: "The colour edit",
  title2: "A touch of rose",
  intro2: "Soft blush, satin lips and everyday shades inspired by the garden.",
  cta2: "Discover makeup",
  collections: "Shop by collection",
  featured: "Our favourites",
  latest: "New on the shelf",
  promo: "Ayurvedic rituals",
  promo2: "A quiet evening",
  rituals:
    "Morning essentials | Skincare, Bath & body\nEveryday colour | Makeup\nEvening wind-down | Wellness, Ayurveda",
  routine: "Make it your ritual",
  help: "Need a closer look?",
  body: "Ask us for a shade photo, a full ingredient list or help choosing a gift.",
  footer: "Beauty, Ayurveda and wellness for everyday rituals.",
  note: "Check the product label for ingredients, directions and warnings. Ask us for a label photo before ordering.",
};
export function somaSamples(shop, editor = false) {
  const categories = [
    "Skincare",
    "Makeup",
    "Ayurveda",
    "Bath & body",
    "Wellness",
  ].map((name, i) => ({ id: "sample-" + i, name, slug: "sample-" + i }));
  const brands = ["Aralia", "Petal & Clay"].map((name, i) => ({
    id: "sample-brand-" + i,
    name,
  }));
  const products = [
    [
      "cream",
      "Jasmine face cream",
      0,
      2850,
      "A soft floral cream in a reusable sage jar.",
      ["30 ml", "50 ml"],
    ],
    [
      "rose",
      "Rose satin lipstick",
      1,
      1950,
      "A satin finish in two garden-inspired shades.",
      ["Wild rose", "Terracotta"],
    ],
    [
      "neem",
      "Neem botanical oil",
      2,
      2400,
      "A botanical oil in an amber glass dropper bottle.",
      ["30 ml", "60 ml"],
    ],
    [
      "coconut",
      "Coconut body milk",
      3,
      3250,
      "A coconut-scented body lotion with a pump dispenser.",
      ["200 ml"],
    ],
    [
      "candle",
      "Lavender candle",
      4,
      1800,
      "Lavender-scented wax poured into a ceramic vessel.",
      ["150 g"],
    ],
    [
      "blush",
      "Hibiscus powder blush",
      1,
      2250,
      "A pressed powder compact with a soft peach finish.",
      ["Peach", "Coral"],
    ],
  ].map(([key, name, c, amount, description, options], i) => {
    const id = "sample-" + key;
    const price = (j) => ({
      max: 1,
      price: shop.prices ? amount + ([0, 2].includes(i) ? j * 600 : 0) : null,
      old: shop.prices
        ? !j && [0, 3, 5].includes(i)
          ? amount + 400
          : 0
        : null,
    });
    return {
      id,
      slug: id,
      name,
      description,
      brand: brands[i % 2].id,
      category: categories[c].id,
      featured: i < 4,
      images: [art + key + ".webp"],
      ...price(0),
      variants: options.map((name, j) => ({
        id: id + "-" + j,
        name,
        ...price(j),
      })),
    };
  });
  const soma = { ...shop.ts.soma };
  if (editor && !soma.reviews)
    soma.reviews =
      "Sample customer | The team sent a shade photo so I could choose my lipstick.";
  return {
    products,
    categories,
    brands,
    shop: { ...shop, orders: false, sample: true, ts: { ...shop.ts, soma } },
  };
}

export function routines(groups, custom) {
  const populated = groups.filter((c) => c.items.length);
  const configured = (custom || defaults.rituals)
    .split("\n")
    .flatMap((line, i) => {
      const [name, terms] = line.split("|");
      if (!name.trim() || !terms) return [];
      const names = terms.split(",").map((x) => x.trim().toLowerCase());
      const matches = populated.filter((c) =>
        names.includes(c.name.toLowerCase()),
      );
      if (!matches.length) return [];
      const items = matches
        .flatMap((c) => c.items.slice(0, 1))
        .concat(matches.flatMap((c) => c.items.slice(1)));
      return [
        {
          id: "routine-" + i,
          name: name.trim(),
          items,
          category: matches.length === 1 ? matches[0].id : null,
        },
      ];
    });
  return configured.length >= 2
    ? configured
    : populated.map((c) => ({ ...c, category: c.id }));
}
