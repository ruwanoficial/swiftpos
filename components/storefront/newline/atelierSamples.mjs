// Presentation data only. Never feed these identifiers into cart or stock actions.
const pieces = [
  [
    "dress",
    "Terracotta tiered dress",
    "Dresses",
    "Maris",
    6850,
    8200,
    "Rust",
    "A square neckline and soft tiers give this midi dress its easy shape. Pair with a woven bag for a slow Sunday out.",
  ],
  [
    "shirt",
    "Sage camp shirt",
    "Linen",
    "Fieldnote",
    4250,
    0,
    "Sage",
    "An open collar and short sleeves keep the silhouette relaxed. Wear it loose over cream trousers.",
  ],
  [
    "bag",
    "Crescent shoulder bag",
    "Accessories",
    "Forma",
    5490,
    6500,
    "Chestnut",
    "A curved handle and rounded base in warm chestnut. Carry it close to the shoulder with a simple linen set.",
  ],
  [
    "trousers",
    "Pleated wide-leg trousers",
    "Trousers",
    "Fieldnote",
    5750,
    0,
    "Cocoa",
    "A high waist, front pleats and a generous leg. Tuck in a light shirt to show the waistband.",
  ],
];
export function atelierSamples(shop, editor = false) {
  const a = shop.ts.atelier || {};
  const categories = [],
    brands = [];
  const products = pieces.map(
    ([key, name, group, label, amount, was, colour, description], i) => {
      const id = "sample-" + key,
        src = "/themes/atelier/" + key + ".webp";
      const brand = "sample-" + label;
      if (!brands.some((b) => b.id === brand))
        brands.push({ id: brand, name: label });
      categories.push({ id, slug: id, name: group, image_url: src });
      const pricing = {
        price: shop.prices ? amount : null,
        old: shop.prices ? was : null,
        max: 1,
      };
      return {
        id,
        slug: id,
        name,
        category: id,
        brand,
        featured: i === 0 || i === 3,
        images: [src],
        description,
        ...pricing,
        variants:
          key === "bag"
            ? []
            : ["S", "M", "L"].map((size) => ({
                id: id + "-" + size,
                name: colour + " / " + size,
                ...pricing,
              })),
      };
    },
  );
  const copy = { ...a };
  if (editor && !a.reviews?.length && !a.reviewLink) {
    copy.reviews = [
      {
        name: "Sample review · Editor only",
        quote: "The size guide helped me choose the right fit.",
        rating: "5",
        piece: pieces[0][1],
      },
    ];
  }
  return {
    products,
    categories,
    brands,
    shop: {
      ...shop,
      sample: true,
      orders: false,
      ts: { ...shop.ts, atelier: copy },
    },
  };
}
