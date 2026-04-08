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

function generateEAN13() {
  const digits = Array.from({ length: 12 }, () => Math.floor(Math.random() * 10));
  const checksum = digits.reduce((sum, d, i) => sum + d * (i % 2 === 0 ? 1 : 3), 0);
  const check = (10 - (checksum % 10)) % 10;
  return [...digits, check].join("");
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
    brand_id: formData.get("brand_id") || null,
    selling_price: parseFloat(formData.get("selling_price")) || 0,
    cost_price: parseFloat(formData.get("cost_price")) || 0,
    compare_at_price: parseFloat(formData.get("compare_at_price")) || null,
    sku: formData.get("sku") || null,
    barcode: formData.get("barcode") || generateEAN13(),
    unit: formData.get("unit") || "piece",
    weight: parseFloat(formData.get("weight")) || null,
    track_stock: formData.get("track_stock") === "on",
    stock_quantity: parseInt(formData.get("stock_quantity")) || 0,
    low_stock_threshold: parseInt(formData.get("low_stock_threshold")) || 5,
    is_active: formData.get("is_active") === "on",
    show_on_pos: formData.get("show_on_pos") === "on",
    show_on_storefront: formData.get("show_on_storefront") === "on",
    is_featured: formData.get("is_featured") === "on",
    warranty_info: formData.get("warranty_info") || null,
    warranty_months: parseInt(formData.get("warranty_months")) || null,
    meta_title: formData.get("meta_title") || null,
    meta_description: formData.get("meta_description") || null,
  };

  const { data, error } = await supabase.from("products").insert(payload).select().single();
  if (error) return { error: error.message };

  // Save product images
  const imageUrls = formData.getAll("image_url");
  if (imageUrls.length > 0) {
    const images = imageUrls.map((url, i) => ({
      product_id: data.id,
      shop_id: shopId,
      url,
      is_primary: i === 0,
      sort_order: i,
    }));
    await supabase.from("product_images").insert(images);
  }

  return { id: data.id };
}

export async function updateProduct(productId, formData) {
  const supabase = await createClient();
  const shopId = await getShopId(supabase);

  const payload = {
    name: formData.get("name"),
    description: formData.get("description") || null,
    short_description: formData.get("short_description") || null,
    category_id: formData.get("category_id") || null,
    brand_id: formData.get("brand_id") || null,
    selling_price: parseFloat(formData.get("selling_price")) || 0,
    cost_price: parseFloat(formData.get("cost_price")) || 0,
    compare_at_price: parseFloat(formData.get("compare_at_price")) || null,
    sku: formData.get("sku") || null,
    barcode: formData.get("barcode") || null,
    unit: formData.get("unit") || "piece",
    weight: parseFloat(formData.get("weight")) || null,
    track_stock: formData.get("track_stock") === "on",
    stock_quantity: parseInt(formData.get("stock_quantity")) || 0,
    low_stock_threshold: parseInt(formData.get("low_stock_threshold")) || 5,
    is_active: formData.get("is_active") === "on",
    show_on_pos: formData.get("show_on_pos") === "on",
    show_on_storefront: formData.get("show_on_storefront") === "on",
    is_featured: formData.get("is_featured") === "on",
    warranty_info: formData.get("warranty_info") || null,
    warranty_months: parseInt(formData.get("warranty_months")) || null,
    meta_title: formData.get("meta_title") || null,
    meta_description: formData.get("meta_description") || null,
  };

  const { error } = await supabase
    .from("products")
    .update(payload)
    .eq("id", productId)
    .eq("shop_id", shopId);

  if (error) return { error: error.message };

  // Sync product images: replace all with current set
  const imageUrls = formData.getAll("image_url");
  await supabase.from("product_images").delete().eq("product_id", productId);
  if (imageUrls.length > 0) {
    const images = imageUrls.map((url, i) => ({
      product_id: productId,
      shop_id: shopId,
      url,
      is_primary: i === 0,
      sort_order: i,
    }));
    await supabase.from("product_images").insert(images);
  }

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
