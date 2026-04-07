"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import slugify from "slugify";
import { nanoid } from "nanoid";

async function getShopId(supabase) {
  const { data: { user } } = await supabase.auth.getUser();
  const { data } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  return data.shop_id;
}

function buildSlug(name) {
  const base = slugify(name, { lower: true, strict: true });
  return `${base}-${nanoid(4)}`;
}

export async function createProduct(formData) {
  const supabase = await createClient();
  const shopId = await getShopId(supabase);

  const name = formData.get("name");
  const slug = buildSlug(name);

  const payload = {
    shop_id: shopId,
    name,
    slug,
    description: formData.get("description") || null,
    short_description: formData.get("short_description") || null,
    category_id: formData.get("category_id") || null,
    selling_price: parseFloat(formData.get("selling_price")) || 0,
    cost_price: parseFloat(formData.get("cost_price")) || 0,
    compare_at_price: parseFloat(formData.get("compare_at_price")) || null,
    sku: formData.get("sku") || null,
    barcode: formData.get("barcode") || null,
    unit: formData.get("unit") || "piece",
    track_stock: formData.get("track_stock") === "on",
    stock_quantity: parseInt(formData.get("stock_quantity")) || 0,
    low_stock_threshold: parseInt(formData.get("low_stock_threshold")) || 5,
    is_active: formData.get("is_active") === "on",
    show_on_pos: formData.get("show_on_pos") === "on",
    show_on_storefront: formData.get("show_on_storefront") === "on",
    is_featured: formData.get("is_featured") === "on",
  };

  const { data, error } = await supabase.from("products").insert(payload).select().single();
  if (error) return { error: error.message };

  redirect(`/products/${data.id}`);
}

export async function updateProduct(productId, formData) {
  const supabase = await createClient();
  const shopId = await getShopId(supabase);

  const payload = {
    name: formData.get("name"),
    description: formData.get("description") || null,
    short_description: formData.get("short_description") || null,
    category_id: formData.get("category_id") || null,
    selling_price: parseFloat(formData.get("selling_price")) || 0,
    cost_price: parseFloat(formData.get("cost_price")) || 0,
    compare_at_price: parseFloat(formData.get("compare_at_price")) || null,
    sku: formData.get("sku") || null,
    barcode: formData.get("barcode") || null,
    unit: formData.get("unit") || "piece",
    track_stock: formData.get("track_stock") === "on",
    stock_quantity: parseInt(formData.get("stock_quantity")) || 0,
    low_stock_threshold: parseInt(formData.get("low_stock_threshold")) || 5,
    is_active: formData.get("is_active") === "on",
    show_on_pos: formData.get("show_on_pos") === "on",
    show_on_storefront: formData.get("show_on_storefront") === "on",
    is_featured: formData.get("is_featured") === "on",
  };

  const { error } = await supabase
    .from("products")
    .update(payload)
    .eq("id", productId)
    .eq("shop_id", shopId);

  if (error) return { error: error.message };
  return { success: true };
}

export async function deleteProduct(productId) {
  const supabase = await createClient();
  const shopId = await getShopId(supabase);

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .eq("shop_id", shopId);

  if (error) return { error: error.message };
  redirect("/products");
}
