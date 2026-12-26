"use client";

import { useState, useRef, useEffect } from "react";
import ProductCard from "./ProductCard";
import { useCartStore } from "@/lib/store/cart-store";

export default function ProductGrid({ products, categories, focusRef, setSearchRef, activeCategory, onCategoryChange, posSettings }) {
  const [search, setSearch] = useState("");
  const searchRef = useRef(null);
  const addItem = useCartStore((s) => s.addItem);

  // Expose focus + search setter to parent
  useEffect(() => {
    if (focusRef)    focusRef.current    = () => searchRef.current?.focus();
    if (setSearchRef) setSearchRef.current = (val) => { setSearch(val); searchRef.current?.focus(); };
  }, [focusRef, setSearchRef]);

  // Keep search box focused for barcode scanning
  useEffect(() => {
    if (posSettings?.keep_search_focused !== false) searchRef.current?.focus();
  }, [posSettings?.keep_search_focused]);

  const filtered = products.filter((p) => {
    const matchSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.variant?.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode?.includes(search);
    const matchCategory = activeCategory === "all" || p.category_id === activeCategory;
    return matchSearch && matchCategory;
  });

  function handleSearchKeyDown(e) {
    if (e.key !== "Enter") return;
    if (posSettings?.barcode_enter_add === false) return;
    const needle = search.trim().toLowerCase();
    if (!needle) return;

    const exact = products.find((p) =>
      p.barcode?.toLowerCase() === needle ||
      p.sku?.toLowerCase() === needle ||
      p.name.toLowerCase() === needle
    );
    if (exact && !(exact.track_stock && exact.stock_quantity<=0)) {
      e.preventDefault();
      addItem(exact,exact.variant);
      setSearch("");
    }
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Search */}
      <div className="p-3 border-b border-gray-200 shrink-0">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={searchRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search or scan barcode..."
            className="w-full h-10 pl-9 pr-4 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Category tabs */}
      {categories.length > 0 && (
        <div className="flex gap-2 px-3 py-2 overflow-x-auto shrink-0 border-b border-gray-100 scrollbar-hide">
          <CategoryTab label="All" active={activeCategory === "all"} onClick={() => onCategoryChange("all")} />
          {categories.map((c) => (
            <CategoryTab key={c.id} label={c.name} active={activeCategory === c.id} onClick={() => onCategoryChange(c.id)} />
          ))}
        </div>
      )}

      {/* Product grid */}
      <div className="flex-1 overflow-y-auto p-3">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <svg className="w-10 h-10 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <p className="text-sm text-gray-400">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5">
            {filtered.map((product) => (
              <ProductCard key={product.variant?.id??product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CategoryTab({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
        active ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
      }`}
    >
      {label}
    </button>
  );
}
