import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(req) {
  const supabase = await createClient();
  const admin = createAdminClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const shopId = profile.shop_id;

  // All tracked products
  const { data: products } = await admin
    .from("products")
    .select("id, name, sku, stock_quantity, low_stock_threshold, cost_price, selling_price, unit, is_active, track_stock, categories(name), brands(name)")
    .eq("shop_id", shopId)
    .eq("track_stock", true)
    .order("stock_quantity", { ascending: true });

  // Sales in last 30 days to identify dead stock
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString();
  const { data: recentSales } = await admin
    .from("order_items")
    .select("product_id, quantity")
    .gte("created_at", thirtyDaysAgo);

  const soldProductIds = new Set((recentSales ?? []).map(s => s.product_id));

  const allProducts = products ?? [];

  // Categories summary
  const catStockMap = {};
  for (const p of allProducts) {
    const cat = p.categories?.name ?? "Uncategorized";
    if (!catStockMap[cat]) catStockMap[cat] = { name: cat, value: 0, count: 0, items: 0 };
    catStockMap[cat].value += p.stock_quantity * (p.cost_price ?? 0);
    catStockMap[cat].count += 1;
    catStockMap[cat].items += p.stock_quantity;
  }

  return NextResponse.json({
    summary: {
      totalValue: allProducts.reduce((s, p) => s + p.stock_quantity * (p.cost_price ?? 0), 0),
      totalRetailValue: allProducts.reduce((s, p) => s + p.stock_quantity * (p.selling_price ?? 0), 0),
      totalProducts: allProducts.length,
      lowStockCount: allProducts.filter(p => p.stock_quantity > 0 && p.stock_quantity <= (p.low_stock_threshold ?? 5)).length,
      outOfStockCount: allProducts.filter(p => p.stock_quantity <= 0).length,
      deadStockCount: allProducts.filter(p => p.stock_quantity > 0 && !soldProductIds.has(p.id)).length,
    },
    products: allProducts.map(p => ({
      ...p,
      stockValue: p.stock_quantity * (p.cost_price ?? 0),
      retailValue: p.stock_quantity * (p.selling_price ?? 0),
      status: p.stock_quantity <= 0 ? "out" : p.stock_quantity <= (p.low_stock_threshold ?? 5) ? "low" : "ok",
      isDead: p.stock_quantity > 0 && !soldProductIds.has(p.id),
    })),
    byCategory: Object.values(catStockMap).sort((a, b) => b.value - a.value),
  });
}
