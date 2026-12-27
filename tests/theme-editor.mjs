import assert from "node:assert/strict";
import { switchDesign, displaySettings } from "../components/storefront/newline/designs.mjs";

const pc = {
  seo_title: "Computer store",
  theme_settings: {
    about: { body: "Repairs" },
    sections: { show_categories: false },
    newline: { accountNumber: "123", heading: "Hardware" },
  },
};
const boutique = switchDesign(pc, "atelier");
assert.equal(boutique.seo_title, "");
boutique.seo_title = "Fashion";
boutique.theme_settings.atelier = { heading: "Evening" };
const restored = switchDesign(JSON.parse(JSON.stringify(boutique)), "newline");
assert.equal(restored.seo_title, pc.seo_title);
assert.deepEqual(restored.theme_settings.about, pc.theme_settings.about);
assert.equal(restored.theme_settings.sections.show_categories, false);
assert.equal(displaySettings(restored.theme_settings).atelier, undefined);
assert.equal(switchDesign(restored, "atelier").seo_title, "Fashion");
for (const design of [restored, boutique]) {
  const settings = design.theme_settings;
  assert.equal(displaySettings(settings).designs, undefined);
  assert.equal(displaySettings(settings).newline.accountNumber, undefined);
  assert.equal(displaySettings(settings, true).newline.accountNumber, "123");
}
assert.equal(displaySettings(boutique.theme_settings).newline.heading, undefined);
