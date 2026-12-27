"use client";
import { useState } from "react";
const pharmacy = [
  ["Droplets", "Skin care", "skin|face|moisturi"],
  ["Smile", "Oral care", "dental|oral|tooth"],
  ["BriefcaseMedical", "First aid", "first aid|dressings"],
  ["Glasses", "Eye care", "vision|glasses|eye"],
  ["Bubbles", "Hair care", "shampoo|hair"],
  ["Thermometer", "Devices", "device|thermometer"],
  ["HeartPulse", "Wellness", "wellness|health"],
  ["HandHeart", "Family care", "family"],
  ["Flower2", "Beauty care", "cosmetics"],
  ["Bandage", "Bandages", "bandage"],
  ["Accessibility", "Mobility", "mobility"],
  ["Stethoscope", "Equipment", "equipment"],
];
const choices = [
  ...pharmacy,
  ["Apple", "Fruit", "fruit|apple|banana|mango"],
  ["Carrot", "Vegetables", "veg|carrot|produce"],
  ["Milk", "Dairy", "dairy|milk|cheese|yog"],
  ["Egg", "Eggs", "egg"],
  ["Croissant", "Bakery", "bakery|bread|pastr"],
  ["Wheat", "Grains", "rice|grain|flour|cereal|wheat"],
  ["Fish", "Seafood", "fish|seafood|prawn"],
  ["Beef", "Meat", "beef|meat|pork"],
  ["Drumstick", "Poultry", "poultry|chicken"],
  ["Coffee", "Tea & coffee", "coffee|tea\\b"],
  ["CupSoda", "Drinks", "beverage|drink|juice|soda"],
  ["GlassWater", "Water", "water"],
  ["Cookie", "Snacks", "snack|cookie|biscuit"],
  ["Candy", "Sweets", "chocolate|sweet|candy|confection"],
  ["IceCreamCone", "Ice cream", "ice cream|dessert"],
  ["Snowflake", "Frozen", "frozen"],
  ["CookingPot", "Cooking", "cooking|pantry|oil"],
  ["Soup", "Soups", "soup|noodle"],
  ["Sprout", "Organic", "organic|herb"],
  ["Salad", "Salads", "salad|greens"],
  ["Package", "Packaged", "canned|packaged"],
  ["Baby", "Baby care", "baby|infant"],
  ["PawPrint", "Pet care", "pet|cat food|dog food"],
  ["BrushCleaning", "Cleaning", "clean|household|detergent"],
  ["Bath", "Personal care", "personal|beauty|bath|soap"],
  ["Pill", "Health", "health|pharmacy|vitamin"],
  ["Shirt", "Clothing", "clothing|apparel"],
  ["Flame", "Spices", "spice|chilli"],
  ["Pizza", "Pizza", "pizza"],
  ["Sandwich", "Deli", "sandwich|deli"],
  ["BottleWine", "Wine", "wine|liquor"],
  ["ShoppingBasket", "Groceries", "grocery|groceries"],
].map(([key, label, pattern]) => ({
  label,
  match: new RegExp(pattern, "i"),
  src:
    (pharmacy.some(([name]) => key === name)
      ? "/themes/carepoint/"
      : "/themes/freshmart/departments/") +
    key +
    ".svg",
}));
export function departmentIcon(name, fallback) {
  return (
    choices.find((x) => x.match.test(name))?.src ||
    fallback ||
    choices.at(-1).src
  );
}
export default function DepartmentIcon({ name, value, onChange }) {
  const [q, search] = useState("");
  const matches = choices.filter(
    (x) =>
      x.label.toLowerCase().includes(q.toLowerCase().trim()) ||
      (q.trim() && x.match.test(q)),
  );
  const selected = choices.find((x) => x.src === value);
  return (
    <details className="rounded-xl border border-gray-200 dark:border-gray-600 p-3 text-sm">
      <summary className="cursor-pointer font-medium">
        Department icon{" "}
        <img
          className="inline-block mx-1 rounded-full size-9 object-cover"
          src={value || departmentIcon(name)}
          alt=""
        />{" "}
        {selected?.label || (value ? "Custom image" : "Automatic")}
      </summary>
      <p className="my-2 text-xs">
        FreshMart and CarePoint suggest icons by name. Selecting an icon
        replaces the category image when saved.
      </p>
      <input
        type="search"
        aria-label="Search icons"
        placeholder="Find an icon…"
        value={q}
        onChange={(e) => search(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.preventDefault();
        }}
        className="w-full px-3 py-2 mb-2 border rounded-lg bg-transparent"
      />
      <button
        type="button"
        className="mb-2 underline"
        onClick={() => onChange(null)}
      >
        Use automatic icon
      </button>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-1 max-h-56 overflow-y-auto">
        {matches.map((x) => (
          <button
            type="button"
            key={x.src}
            aria-pressed={value === x.src}
            onClick={() => onChange(x.src)}
            className="rounded-lg p-1 text-xs border border-transparent hover:border-emerald-400 aria-pressed:border-emerald-600 aria-pressed:bg-emerald-100 aria-pressed:text-emerald-950"
          >
            <img src={x.src} alt="" className="size-10 mx-auto mb-1" />
            {x.label}
          </button>
        ))}
        {!matches.length && <p className="col-span-full">No matching icons.</p>}
      </div>
    </details>
  );
}
