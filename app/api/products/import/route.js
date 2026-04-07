import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

function slugify(str) {
  return str.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

export async function POST(req) {
  const supabase = await createClient();
  const admin = createAdminClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const { products } = await req.json();

  if (!products?.length) return NextResponse.json({ error: "No products provided" }, { status: 400 });

  // Pre-fetch existing categories for this shop
  const { data: existingCats } = await admin.from("categories")
    .select("id, name").eq("shop_id", profile.shop_id);
  const catMap = Object.fromEntries((existingCats ?? []).map(c => [c.name.toLowerCase(), c.id]));

  let created = 0;
  let skipped = 0;

  for (const product of products) {
    // Resolve category
    let categoryId = null;
    if (product.category_name) {
      const key = product.category_name.toLowerCase();
      if (catMap[key]) {
        categoryId = catMap[key];
      } else {
        // Create the category
        const slug = slugify(product.category_name);
        const { data: newCat } = await admin.from("categories").insert({
          shop_id: profile.shop_id,
          name: product.category_name,
          slug,
        }).select("id, name").single();
        if (newCat) {
          catMap[newCat.name.toLowerCase()] = newCat.id;
          categoryId = newCat.id;
        }
      }
    }

    // Generate slug
    const baseSlug = slugify(product.name);
    const slug = product.sku ? `${baseSlug}-${product.sku.toLowerCase()}` : `${baseSlug}-${Date.now()}`;

    const { error } = await admin.from("products").insert({
      shop_id: profile.shop_id,
      name: product.name,
      slug,
      sku: product.sku || null,
      barcode: product.barcode || null,
      category_id: categoryId,
      cost_price: product.cost_price ?? 0,
      selling_price: product.selling_price,
      stock_quantity: product.stock_quantity ?? 0,
      unit: product.unit || "pcs",
      description: product.description || null,
      track_stock: true,
      is_active: true,
      show_on_pos: true,
      show_on_storefront: true,
    });

    if (error) {
      // Skip duplicates (unique SKU or slug conflict)
      if (error.code === "23505") { skipped++; }
      else { skipped++; }
    } else {
      created++;
    }
  }

  return NextResponse.json({ created, skipped });
}
