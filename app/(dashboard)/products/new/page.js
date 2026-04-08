"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import ProductForm from "@/components/products/ProductForm";
import { createProduct } from "../actions";

export default function NewProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(null); // { id } after save
  const [formKey, setFormKey] = useState(0); // reset form on "add another"

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
      const shopId = profile.shop_id;
      const [{ data: cats }, { data: brnds }] = await Promise.all([
        supabase.from("categories").select("id, name").eq("shop_id", shopId).eq("is_active", true).order("name"),
        supabase.from("brands").select("id, name").eq("shop_id", shopId).order("name"),
      ]);
      setCategories(cats ?? []);
      setBrands(brnds ?? []);
    }
    load();
  }, []);

  async function handleSave(formData) {
    setSaving(true);
    const result = await createProduct(formData);
    setSaving(false);
    if (result?.error) return result;
    setSaved(result); // { id }
    return result;
  }

  if (saved) {
    return (
      <div className="p-6 max-w-lg mx-auto mt-16 text-center">
        <div className="w-16 h-16 bg-green-100 dark:bg-green-500/15 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Product created!</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">What would you like to do next?</p>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => { setSaved(null); setFormKey(k => k + 1); }}
            className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl transition-colors">
            + Add another product
          </button>
          <button
            onClick={() => router.push(`/products/${saved.id}`)}
            className="w-full py-3 bg-gray-100 dark:bg-white/8 hover:bg-gray-200 dark:hover:bg-white/12 text-gray-900 dark:text-white font-semibold rounded-xl transition-colors">
            View this product
          </button>
          <button
            onClick={() => router.push("/products")}
            className="w-full py-3 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white font-medium text-sm transition-colors">
            Go to product list
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/products" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add product</h1>
      </div>
      <ProductForm key={formKey} categories={categories} brands={brands} onSave={handleSave} saving={saving} />
    </div>
  );
}
