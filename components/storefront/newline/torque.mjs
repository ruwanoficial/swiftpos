export const art = "/themes/torque/";
export const defaults = {
  tag: "Automotive spare parts",
  title: "Get back on the road.",
  intro:
    "Find replacement parts by vehicle or search with the number on your original part.",
  cta: "Browse parts",
  tag2: "Service essentials",
  title2: "Ready for the next service?",
  intro2: "Explore filters, ignition parts and everyday maintenance items.",
  cta2: "Shop service parts",
  finderTitle: "Find parts by vehicle",
  collections: "Shop by department",
  featured: "Workshop picks",
  latest: "New arrivals",
  promo: "Brake components",
  promo2: "Suspension parts",
  help: "Need help finding a part?",
  body: "Share the original part number, a photo and your vehicle details with our parts desk.",
  footer: "Replacement parts and maintenance essentials for your vehicle.",
  note: "Confirm the original part number, engine and trim with the shop before ordering. A model and year match alone does not guarantee fit.",
};
export const vehicleTypes = [
  "Car",
  "Van",
  "Motorcycle",
  "Scooter",
  "Three-wheeler",
  "Truck",
  "Bus",
  "SUV",
  "Tractor",
].map((name) => ({ name, enabled: true }));
export const typeKey = (name) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[\s-]/g, "")
    .replace(/^threewheel$/, "threewheeler");
export function vehicleRows(products, settings = {}) {
  const enabled = (settings.vehicleTypes ?? vehicleTypes).filter(
    (t) => t.enabled,
  );
  const names = new Map(enabled.map((t) => [typeKey(t.name), t.name]));
  return products.flatMap(applications).flatMap((row) => {
    const type = row.type
      ? names.get(typeKey(row.type))
      : settings.legacyType === "off" || !enabled.length
        ? null
        : settings.legacyType
          ? names.get(typeKey(settings.legacyType))
          : "Unclassified";
    return type ? [{ ...row, type }] : [];
  });
}
export function applications(p) {
  return (p.description || "").split("\n").flatMap((line) => {
    const m = line.match(
      /^\s*Fits:\s*(?:([^|]+)\|)?([^|]+)\|([^|]+)\|\s*(\d{4})(?:\s*[-–]\s*(\d{4}))?\s*$/i,
    );
    if (!m) return [];
    const type = m[1]?.trim() || "",
      make = m[2].trim(),
      model = m[3].trim(),
      start = Number(m[4]),
      end = Number(m[5] || m[4]);
    return (!m[1] || type) &&
      make &&
      model &&
      start >= 1885 &&
      end <= 2100 &&
      start <= end
      ? [{ type, make, model, start, end, p }]
      : [];
  });
}
export function matchesPart(p, query) {
  const key = query.toLowerCase().trim();
  const code = (p.sku || "").toLowerCase().replace(/[-\s]/g, "");
  return key
    .split(/\s+/)
    .every((word) =>
      [p.name, p.description, p.sku, code, ...p.variants.map((v) => v.name)]
        .join(" ")
        .toLowerCase()
        .includes(word),
    );
}
export function torqueSamples(shop, editor = false) {
  const categories = [
    "Brakes",
    "Filters",
    "Ignition",
    "Suspension",
    "Electrical",
    "Wipers",
  ].map((name, i) => ({ name, id: "sample-" + i, slug: "sample-" + i }));
  const brands = ["Axleworks", "Roadsmith"].map((name, i) => ({
    name,
    id: "demo-" + i,
  }));
  const car = "Fits: Car | Meridian | City 1.5 | 2016-2020",
    van = "Fits: Van | Meridian | Cargo 2.0 | 2018-2023",
    bike = "Fits: Motorcycle | Ridge | Street 150 | 2019-2024",
    scooter = "Fits: Scooter | Ridge | Glide 125 | 2020-2024",
    three = "Fits: Three-wheeler | Apex | Trio | 2017-2022";
  const products = [
    [
      "brake",
      "Front disc and pad kit",
      "BR-408",
      24800,
      [car],
      ["Front axle kit"],
    ],
    [
      "filter",
      "Oil filter cartridge",
      "OF-221",
      1850,
      [car, van],
      ["Single", "Twin pack"],
    ],
    [
      "plug",
      "Spark plug pair",
      "SP-602",
      3600,
      [bike, car, scooter, three],
      [],
    ],
    ["shock", "Rear suspension unit", "SU-214", 12500, [bike, scooter], []],
    ["alternator", "Alternator assembly", "EL-809", 38500, [van], []],
    ["wiper", "Front wiper set", "WP-310", 2900, [car, van], []],
  ].map(([key, name, sku, amount, fit, options], i) => {
    const id = "sample-" + key,
      images = [art + key + ".webp"];
    categories[i].image_url = images[0];
    const pricing = (j) => ({
      max: 1,
      price: shop.prices ? amount * (j + 1) : null,
      old: shop.prices ? (!j && i % 2 === 0 ? amount + 600 : 0) : null,
    });
    return {
      id,
      slug: id,
      sku,
      name,
      images,
      category: categories[i].id,
      brand: brands[i % 2].id,
      featured: i < 4,
      description: [
        "Demonstration only. Vehicle names and applications are fictional.",
        ...fit,
      ].join("\n"),
      ...pricing(0),
      variants: options.map((name, j) => ({
        id: id + "-" + j,
        name,
        ...pricing(j),
      })),
    };
  });
  const torque = { ...shop.ts.torque };
  if (editor && !torque.reviews)
    torque.reviews =
      "Sample customer | Searching the number on my old filter saved me a trip.";
  return {
    products,
    categories,
    brands,
    shop: { ...shop, sample: true, orders: false, ts: { ...shop.ts, torque } },
  };
}
