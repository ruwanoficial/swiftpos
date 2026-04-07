"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import ProductForm from "@/components/products/ProductForm";
import { createProduct } from "../actions";
import { useEffect } from "react";

export default function NewProductPage() {
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
      const { data } = await supabase.from("categories").select("id, name").eq("shop_id", profile.shop_id).eq("is_active", true).order("name");
      setCategories(data ?? []);
    }
    load();
  }, []);

  async function handleSave(formData) {
    setSaving(true);
    const result = await createProduct(formData);
    setSaving(false);
    return result;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/products" className="text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Add product</h1>
      </div>
      <ProductForm categories={categories} onSave={handleSave} saving={saving} />
    </div>
  );
}
