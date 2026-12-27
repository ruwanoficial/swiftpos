// Keep one active set of database fields for the public storefront and SEO.
// Only creative fields are copied. Never duplicate bank, domain or customer data.
export function designId(settings) {
  if (settings?.template === "freshmart") return "freshmart";
  return settings?.template === "atelier" ? "atelier" : "newline";
}
export function switchDesign(form, next) {
  const ts = form.theme_settings;
  const old = designId(ts);
  if (old === next)
    return {
      ...form,
      storefront_theme: "newline",
      ...(next === "freshmart" ? { storefront_allow_orders: false } : {}),
    };
  const fields = [
    "seo_title",
    "seo_description",
    "description",
    "storefront_announcement",
    "storefront_tagline",
    "storefront_primary_color",
    "storefront_accent_color",
  ];
  const snapshot = {
    copy: Object.fromEntries(fields.map((k) => [k, form[k]])),
    about: ts.about,
    hero: ts.hero,
    sections: ts.sections,
  };
  const designs = { ...ts.designs, [old]: snapshot };
  const saved = designs[next];
  const copy = Object.fromEntries(
    fields.map((k) => [
      k,
      saved?.copy?.[k] ?? (k.endsWith("_color") ? "#63CEFF" : ""),
    ]),
  );
  delete designs[next];
  return {
    ...form,
    ...copy,
    storefront_allow_orders:
      next === "freshmart"
        ? false
        : old === "freshmart"
          ? !!ts.previousOrders
          : form.storefront_allow_orders,
    storefront_theme: "newline",
    theme_settings: {
      ...ts,
      template: next,
      previousOrders:
        next === "freshmart" ? !!form.storefront_allow_orders : undefined,
      designs,
      about: saved?.about || {
        enabled: true,
        title: next === "atelier" ? "Our story" : "About us",
        body: "",
        image_url: "",
      },
      hero: saved?.hero || {
        heading: "",
        subheading: "",
        cta_label: "Shop all",
        bg_image_url: "",
      },
      sections: saved?.sections || {
        show_featured: true,
        show_categories: true,
        show_new_arrivals: true,
      },
    },
  };
}
export function displaySettings(source, bank = false) {
  const { designs, previousOrders, freshmart, atelier, newline, ...common } =
    source || {};
  if (designId(source) === "freshmart")
    return {
      ...common,
      freshmart: freshmart || {},
      newline: { business: false, repairs: false },
    };
  if (designId(source) === "atelier") {
    const { bankName, accountName, accountNumber, branch } = newline || {};
    return {
      ...common,
      atelier,
      newline: {
        ...(bank ? { bankName, accountName, accountNumber, branch } : {}),
        courier: atelier?.courier,
        repairs: false,
        business: false,
      },
    };
  }
  const pc = { ...newline };
  if (!bank)
    for (const key of ["bankName", "accountName", "accountNumber", "branch"])
      delete pc[key];
  return { ...common, newline: pc };
}
