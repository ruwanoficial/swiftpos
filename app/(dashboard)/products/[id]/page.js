"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import ProductOptions from "@/components/products/ProductOptions";
import ProductForm from "@/components/products/ProductForm";
import { updateProduct, deleteProduct } from "../actions";

export default function EditProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase.from("users").select("shop_id,role,is_active").eq("id", user.id).single();

      const [{ data: prod }, { data: cats }, { data: brnds }, { data: imgs },variants] = await Promise.all([
        supabase.from("products").select("*").eq("shop_id",profile.shop_id).eq("id", id).single(),
        supabase.from("categories").select("id, name").eq("shop_id", profile.shop_id).eq("is_active", true).order("name"),
        supabase.from("brands").select("id, name").eq("shop_id", profile.shop_id).order("name"),
        supabase.from("product_images").select("*").eq("product_id", id).order("sort_order"),
        supabase.from("product_variants").select("*").eq("shop_id",profile.shop_id).eq("product_id",id).eq("is_active",true).order("name"),
      ]);

      setProduct(prod?{ ...prod, options:variants.data, manageOptions:profile.is_active&&["owner","manager"].includes(profile.role), product_images: imgs ?? [] }:null);
      setCategories(cats ?? []);
      setBrands(brnds ?? []);
      setLoading(false);
    }
    load();
  }, [id]);

  async function handleSave(formData) {
    setSaving(true);
    setSaved(false);
    formData.set("original_stock",String(product.stock_quantity));
    const result = await updateProduct(id, formData);
    setSaving(false);
    if (!result?.error) {setSaved(true);setProduct(prev=>({...prev,track_stock:formData.get("track_stock")==="on",stock_quantity:Number(formData.get("stock_quantity"))}));}
    return result;
  }

  async function handleDelete() {
    return await deleteProduct(id);
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-900 rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Product not found.</p>
        <Link href="/products" className="mt-2 inline-block text-sm text-gray-900 underline">Back to products</Link>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/products" className="text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
          {saved && <p className="text-sm text-green-600 mt-0.5">Saved successfully</p>}
        </div>
      </div>
      {product.manageOptions&&product.options&&<ProductOptions key={product.id} product={product} options={product.options} onChange={options=>setProduct(prev=>({...prev,options}))}/>}
      <ProductForm
        product={product}
        categories={categories}
        brands={brands}
        onSave={handleSave}
        onDelete={handleDelete}
        saving={saving}
      />
    </div>
  );
}
