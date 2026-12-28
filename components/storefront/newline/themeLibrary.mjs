import { designId, switchDesign } from "./designs.mjs";

const pick = (obj, keys) =>
  Object.fromEntries(
    keys.filter((k) => obj?.[k] !== undefined).map((k) => [k, obj[k]]),
  );
const payment = [
  "bankName",
  "branch",
  "accountName",
  "accountNumber",
  "prepay",
];
const contactCopy = ["enabled", "image_url", "title", "intro"];
const creative = [
  "seo_title",
  "seo_description",
  "description",
  "storefront_announcement",
  "storefront_tagline",
  "storefront_primary_color",
  "storefront_accent_color",
];

// Keep shop identity, fulfilment, permissions and payment details out of every snapshot.
export function capture(form, plan = null) {
  const ts = form.theme_settings,
    id = designId(ts);
  const design = { ...ts[id] };
  for (const key of payment) delete design[key];
  return {
    id,
    copy: pick(form, creative),
    pages: pick(ts, ["hero", "about", "sections", "seo"]),
    contact: pick(ts.contact, contactCopy),
    design,
    hidden: ts.categorySetup?.[id] ?? [],
    plan,
  };
}
export function openTheme(live, id, snapshot) {
  const base = switchDesign(live, id);
  const ts = base.theme_settings;
  if (!snapshot || snapshot.id !== id) {
    if (id !== designId(live.theme_settings))
      return {
        ...base,
        theme_settings: {
          ...ts,
          contact: {
            ...ts.contact,
            enabled: true,
            image_url: "",
            title: "",
            intro: "",
          },
        },
      };
    return base;
  }
  return {
    ...base,
    ...snapshot.copy,
    theme_settings: {
      ...ts,
      ...snapshot.pages,
      seo: snapshot.pages.seo ?? {},
      contact: { ...ts.contact, ...snapshot.contact },
      [id]: {
        ...snapshot.design,
        ...(id === "newline" ? pick(ts.newline, payment) : {}),
      },
      categorySetup: { ...ts.categorySetup, [id]: snapshot.hidden },
    },
  };
}
export function sharedChanged(live, form) {
  const base = switchDesign(live, designId(form.theme_settings));
  function shared(f) {
    const { theme_settings: ts, ...rest } = f;
    for (const k of [...creative, "storefront_theme"]) delete rest[k];
    const contact = { ...ts.contact };
    for (const k of contactCopy) delete contact[k];
    return JSON.stringify([rest, contact, pick(ts.newline, payment)]);
  }
  return shared(base) !== shared(form);
}
export function publishLibrary(live, form, library, consumeDraft = true) {
  const old = capture(live),
    next = capture(form);
  const drafts = { ...library.drafts };
  if (consumeDraft) delete drafts[next.id];
  return {
    drafts,
    previous: old,
    published: { ...library.published, [old.id]: old, [next.id]: next },
  };
}
