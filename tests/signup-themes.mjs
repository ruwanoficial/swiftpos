import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import slugify from "slugify";
import {
  initialStorefront,
  shopDesigns,
  STOREFRONT_THEMES,
} from "../lib/storeThemes.mjs";
import { BUSINESS_CATEGORIES } from "../lib/storeCategories.mjs";
import {
  designId,
  displaySettings,
} from "../components/storefront/newline/designs.mjs";

const source = readFileSync("app/(auth)/register/actions.js", "utf8")
  .replace(/^import .*$/gm, "")
  .replace("export async", "async");
let writes,
  checks = 0;
const admin = {
  from(table) {
    return {
      insert(data) {
        writes[table] = data;
        return {
          select() {
            return this;
          },
          single() {
            return { data: { ...data, id: "shop-id" } };
          },
        };
      },
    };
  },
};
const deps = {
  initialStorefront,
  slugify,
  BUSINESS_CATEGORIES,
  TRIAL_DAYS: 3,
  createClient: () => ({
    auth: { signInWithPassword: () => ({ data: { session: true } }) },
  }),
  createAdminClient: () => admin,
  createVerifiedAccount: () => {
    checks++;
    return { user: { id: "owner" } };
  },
  redirect: () => {},
  platformUrl: "https://ceylonra.com",
  welcomeEmail: () => ({}),
  later: () => {},
  sendEmail: () => {},
};
const register = new Function(
  ...Object.keys(deps),
  source + ";return registerShop",
)(...Object.values(deps));
async function run(type, design) {
  writes = {};
  const fields = new FormData();
  for (const [k, v] of Object.entries({
    businessType: type,
    shopName: "Demo",
    email: "example@example.test",
    fullName: "Demo",
    password: "fixture123",
    confirmPassword: "fixture123",
    design,
  }))
    fields.set(k, v);
  return register(fields);
}
for (const [type, theme] of Object.entries(shopDesigns)) {
  const chosen = theme || "signal";
  assert.equal(await run(type, theme || chosen), undefined);
  assert.equal(designId(displaySettings(writes.shops.theme_settings)), chosen);
  assert.deepEqual(
    writes.categories.map((c) => c.name),
    BUSINESS_CATEGORIES[type],
  );
  if (theme)
    assert.equal(initialStorefront(type).theme_settings.template, theme);
}
for (const { id } of STOREFRONT_THEMES) {
  await run("grocery", id);
  assert.equal(writes.shops.theme_settings.template, id);
  assert.deepEqual(
    writes.categories.map((c) => c.name),
    BUSINESS_CATEGORIES.grocery,
  );
}
const before = checks;
assert((await run("phone", "invalid")).error);
assert((await run("invalid", "")).error);
assert.equal(checks, before);
assert.deepEqual(writes, {});
console.log(
  "Registration defaults, all theme overrides, POS categories and invalid selections passed",
);
