import assert from "node:assert/strict";
import {
  categoryOptions,
  visibleCategories,
  starterSlug,
  recommendations,
} from "../lib/storeCategories.mjs";
import {
  switchDesign,
  displaySettings,
} from "../components/storefront/newline/designs.mjs";
const row = (name, slug, count = 0) => ({
  name,
  id: slug,
  slug,
  products: [{ count }],
  is_active: true,
  show_on_storefront: true,
});
const rows = [
  row("Men", "men-0"),
  row("Women", "women-1", 1),
  row("Kids", "kids-custom"),
  row("Brakes", "brakes-123"),
  row("Dairy & Eggs", "dairy-and-eggs-1"),
  { ...row("Sportswear", "sportswear-5"), image_url: "custom" },
];
const options = categoryOptions(rows, "torque");
assert.deepEqual(
  options.unused.map((r) => r.name),
  ["Men", "Dairy & Eggs"],
);
assert(!options.missing.includes("Brakes"));
const hidden = options.unused.map((c) => c.id);
assert.equal(visibleCategories(rows, [], hidden).length, 4);
assert.equal(
  visibleCategories(rows, [{ category_id: "men-0" }], hidden).length,
  5,
);
for (const [theme, names] of Object.entries(recommendations)) {
  const added = names.map((name) => row(name, starterSlug(name)));
  assert.deepEqual(categoryOptions(added, theme).missing, []);
  assert.deepEqual(categoryOptions(added, theme).unused, []);
}
const form = {
  theme_settings: { template: "torque", categorySetup: { torque: hidden } },
};
const switched = switchDesign(form, "atelier");
assert(!switched.theme_settings.categorySetup.atelier);
assert.deepEqual(
  switchDesign(switched, "torque").theme_settings.categorySetup.torque,
  hidden,
);
assert(!displaySettings(form.theme_settings).categorySetup);
console.log("Storefront category checks passed");
