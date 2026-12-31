import {getBranch,localProducts} from "@/lib/branches";
import { reportContext, readPages, orderRows } from "@/lib/utils/sales.mjs";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { shopId, clock, range, from, to } = await reportContext(
      supabase,
      user.id,
      new URL(req.url).searchParams,
    );
    // All tracked products
    const products = await readPages(
      admin
        .from("products")
        .select(
          "id, name, sku, stock_quantity, low_stock_threshold, cost_price, selling_price, unit, is_active, track_stock, categories(name), brands(name), product_variants(id,shop_id,name,sku,stock_quantity,low_stock_threshold,selling_price,cost_price,is_active)",
        )
        .eq("shop_id", shopId)
        .eq("track_stock", true)
        .eq("is_active", true)
        .order("stock_quantity", { ascending: true }),
    );

    // Sales in last 30 days to identify dead stock
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString();
    const recentSales = await readPages(
      supabase
        .from("order_items")
        .select("product_id,variant_id,quantity,refunded_quantity,orders!inner(status,shop_id)")
        .eq("shop_id", shopId)
        .eq("orders.shop_id", shopId)
        .in("orders.status", ["completed","partially_refunded"])
        .gte("created_at", thirtyDaysAgo),
    );

    const soldProductIds = new Set(
      (recentSales ?? []).filter(s=>s.quantity>s.refunded_quantity).map((s) => s.variant_id??s.product_id),
    );

    const allProducts=localProducts(products,await getBranch()).flatMap(({product_variants,...p})=>{
 if(!product_variants?.length)return [p]
 return product_variants.filter(v=>v.shop_id===shopId&&v.is_active).map(v=>({...p,...v,parentId:p.id,name:p.name+" / "+v.name,cost_price:v.cost_price??p.cost_price}))
})

    // Categories summary
    const catStockMap = Object.create(null);
    for (const p of allProducts) {
      const cat = p.categories?.name ?? "Uncategorized";
      if (!catStockMap[cat])
        catStockMap[cat] = { name: cat, value: 0, count: 0, items: 0 };
      catStockMap[cat].value += p.stock_quantity * (p.cost_price ?? 0);
      catStockMap[cat].count += 1;
      catStockMap[cat].items += p.stock_quantity;
    }

    return NextResponse.json({
      summary: {
        totalValue: allProducts.reduce(
          (s, p) => s + p.stock_quantity * (p.cost_price ?? 0),
          0,
        ),
        totalRetailValue: allProducts.reduce(
          (s, p) => s + p.stock_quantity * (p.selling_price ?? 0),
          0,
        ),
        totalProducts: allProducts.length,
        lowStockCount: allProducts.filter(
          (p) =>
            p.stock_quantity > 0 &&
            p.stock_quantity <= (p.low_stock_threshold ?? 5),
        ).length,
        outOfStockCount: allProducts.filter((p) => p.stock_quantity <= 0)
          .length,
        deadStockCount: allProducts.filter(
          (p) => p.stock_quantity > 0 && !soldProductIds.has(p.id),
        ).length,
      },
      products: allProducts.map((p) => ({
        ...p,
        stockValue: p.stock_quantity * (p.cost_price ?? 0),
        retailValue: p.stock_quantity * (p.selling_price ?? 0),
        status:
          p.stock_quantity <= 0
            ? "out"
            : p.stock_quantity <= (p.low_stock_threshold ?? 5)
              ? "low"
              : "ok",
        isDead: p.stock_quantity > 0 && !soldProductIds.has(p.id),
      })),
      byCategory: Object.values(catStockMap).sort((a, b) => b.value - a.value),
    });
  } catch (error) {
    console.error("[reports/inventory]", error.code ?? error.message);
    const invalid = error instanceof RangeError;
    return NextResponse.json(
      {
        error: invalid
          ? "Choose a valid date range."
          : "Unable to load the inventory report. Retry or contact the administrator.",
      },
      { status: invalid ? 400 : 500 },
    );
  }
}
