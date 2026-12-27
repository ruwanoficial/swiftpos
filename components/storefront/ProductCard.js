"use client";
import { Package as UiPackage } from "lucide-react";


import Link from "next/link";
import { useStorefrontCart } from "@/lib/store/storefront-cart-store";
import { formatCurrency } from "@/lib/utils/format";
import { useState } from "react";

export default function StorefrontProductCard({ product, slug }) {
  const addItem = useStorefrontCart((s) => s.addItem);
  const [added, setAdded] = useState(false);
  const image = product.product_images?.find((i) => i.is_primary) ?? product.product_images?.[0];
  const outOfStock = product.track_stock && product.stock_quantity <= 0;
  const onSale = product.compare_at_price > product.selling_price;
  const discount = onSale ? Math.round((1 - product.selling_price / product.compare_at_price) * 100) : 0;

  function handleAdd(e) {
    e.preventDefault();
    if (outOfStock) return;
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div className="group relative flex flex-col rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
      style={{ backgroundColor: "var(--sf-bg-card)", border: "1px solid var(--sf-border)" }}>

      {/* Image container */}
      <Link href={`/store/${slug}/products/${product.slug}`} className="relative block aspect-square overflow-hidden"
        style={{ backgroundColor: "var(--sf-bg-soft)" }}>
        {image ? (
          <img src={image.url} alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl opacity-30"><UiPackage aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3"
          style={{ background: "linear-gradient(to top, color-mix(in srgb, var(--sf-primary) 15%, transparent) 0%, transparent 60%)" }}>
        </div>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {product.is_featured && (
            <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full"
              style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}>
              ✦ Featured
            </span>
          )}
          {onSale && (
            <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-red-500 text-white">
              -{discount}%
            </span>
          )}
          {outOfStock && (
            <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full"
              style={{ backgroundColor: "var(--sf-bg-soft)", color: "var(--sf-text-muted)" }}>
              Sold out
            </span>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        <div className="flex-1">
          <Link href={`/store/${slug}/products/${product.slug}`}>
            <h3 className="font-semibold text-sm leading-snug line-clamp-2 hover:underline underline-offset-2"
              style={{ color: "var(--sf-text)" }}>
              {product.name}
            </h3>
          </Link>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="font-bold text-base" style={{ color: "var(--sf-text)" }}>
              {formatCurrency(product.selling_price)}
            </span>
            {onSale && (
              <span className="text-xs line-through" style={{ color: "var(--sf-text-muted)" }}>
                {formatCurrency(product.compare_at_price)}
              </span>
            )}
          </div>
        </div>

        <button onClick={handleAdd} disabled={outOfStock}
          className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-[1.02] hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none"
          style={{
            backgroundColor: added ? "var(--sf-primary-light)" : "var(--sf-primary)",
            color: added ? "var(--sf-primary)" : "var(--sf-text-on-primary)",
          }}>
          {added ? "✓ Added!" : outOfStock ? "Sold out" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
