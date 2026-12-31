import { readPages } from "@/lib/utils/sales.mjs";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export const getBranch = cache(async () => {
  const db = await createClient();
  const { data, error } = await db.rpc("branch_context");
  if (error && !["PGRST202", "42883"].includes(error.code)) throw error;
  if (!data?.active) return null;
  return { ...data, current: data.locations.find((l) => l.id === data.active) };
});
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

export const lowStockForBranch = cache(async (db, shopId) => {
  const ctx = await getBranch();
  const query = db
    .from("products")
    .select(
      "id,name,stock_quantity,low_stock_threshold,product_variants(id,name,shop_id,is_active,stock_quantity)",
      { count: "exact" },
    )
    .eq("shop_id", shopId)
    .eq("track_stock", true)
    .eq("is_active", true);
  if (!ctx || ctx.current.is_default)
    return query.lt("stock_quantity", 5).order("stock_quantity").limit(5);
  const list = localProducts(await readPages(query), ctx)
    .flatMap((p) => {
      const vs = p.product_variants?.filter(
        (v) => v.is_active && v.shop_id === shopId,
      );
      return vs?.length
        ? vs.map((v) => ({ ...v, name: p.name + " · " + v.name }))
        : [p];
    })
    .filter((p) => p.stock_quantity < 5)
    .sort((a, b) => a.stock_quantity - b.stock_quantity);
  return { count: list.length, data: list.slice(0, 5) };
});
