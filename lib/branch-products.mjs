export function localProducts(products, context) {
  if (!context || context.current.is_default) return products;
  const rows = new Map(
    (context.stock ?? []).map((r) => [r.variant_id || r.product_id, r]),
  );
  function apply(p) {
    const row = rows.get(p.id);
    return {
      ...p,
      stock_quantity: row?.quantity ?? 0,
      selling_price: row?.price ?? p.selling_price,
    };
  }
  return products.map((p) => ({
    ...apply(p),
    product_variants: p.product_variants?.map(apply),
  }));
}
