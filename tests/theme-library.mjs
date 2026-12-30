import assert from "node:assert/strict";
import {
  capture,
  openTheme,
  publishLibrary,
  sharedChanged,
} from "../components/storefront/newline/themeLibrary.mjs";
import { displaySettings } from "../components/storefront/newline/designs.mjs";
import { recommendations } from "../lib/storeCategories.mjs";

let live = {
  storefront_theme: "newline",
  storefront_allow_orders: true,
  storefront_custom_domain: "example.lk",
  theme_settings: {
    template: "newline",
    newline: {
      accountNumber: "private-value",
      bankName: "private-bank",
      prepay: true,
    },
    contact: { phone: "private-phone", title: "Get in touch" },
  },
};
let library = { drafts: {} };
const ids = Object.keys(recommendations);
for (const id of ids) {
  const form = openTheme(live, id);
  assert(!sharedChanged(live, form));
  form.theme_settings = {
    ...form.theme_settings,
    [id]: { ...form.theme_settings[id], heading: "Draft " + id },
    contact: { ...form.theme_settings.contact, title: "Contact " + id },
    categorySetup: { [id]: [id] },
  };
  form.description = id;
  library.drafts[id] = capture(form, { add: ["Test"], hide: [] });
}
assert.equal(live.theme_settings.template, "newline");
assert(!JSON.stringify(library).includes("private-"));
assert(!JSON.stringify(library).includes("example.lk"));
assert(
  !displaySettings({ ...live.theme_settings, themeLibrary: library })
    .themeLibrary,
);
for (let round = 0; round < 3; round++) {
  for (const id of ids) {
    const snapshot = library.drafts[id] ?? library.published[id];
    const next = openTheme(live, id, snapshot);
    assert.equal(next.theme_settings[id].heading, "Draft " + id);
    assert.equal(next.description, id);
    assert.equal(next.theme_settings.contact.title, "Contact " + id);
    assert.equal(next.theme_settings.contact.phone, "private-phone");
    assert.equal(next.theme_settings.newline.accountNumber, "private-value");
    assert.deepEqual(next.theme_settings.categorySetup[id], [id]);
    assert(!sharedChanged(live, next));
    assert(
      sharedChanged(live, {
        ...next,
        storefront_custom_domain: "different.lk",
      }),
    );
    library = publishLibrary(live, next, library);
    assert.equal(library.previous.id, live.theme_settings.template);
    assert(!library.drafts[id]);
    assert(!JSON.stringify(library).includes("private-"));
    live = next;
  }
}
assert.equal(Object.keys(library.published).length, ids.length);
const previous = library.previous;
const restored = openTheme(live, previous.id, previous);
assert.equal(restored.description, previous.id);
assert.equal(restored.storefront_allow_orders, true);
assert.equal(restored.storefront_custom_domain, "example.lk");
console.log(
  "All designs retained independent drafts, settings and category preferences over three cycles",
);
