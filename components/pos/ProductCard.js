"use client";

import { useCartStore } from "@/lib/store/cart-store";
import { formatCurrency } from "@/lib/utils/format";

export default function ProductCard({ product }) {
  const addItem = useCartStore((s) => s.addItem);
  const image = product.product_images?.find((i) => i.is_primary) ?? product.product_images?.[0];

  const outOfStock = product.track_stock && product.stock_quantity <= 0;

  return (
    <button
      onClick={() => !outOfStock && addItem(product,product.variant)}
      disabled={outOfStock}
      className={`relative flex flex-col bg-white rounded-xl border text-left transition-all active:scale-95 ${
        outOfStock
          ? "border-gray-200 opacity-50 cursor-not-allowed"
          : "border-gray-200 hover:border-gray-400 hover:shadow-sm cursor-pointer"
      }`}
    >
      {/* Image */}
      <div className="aspect-square w-full rounded-t-xl bg-gray-100 overflow-hidden">
        {image ? (
          <img src={image.url} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-2.5">
        <p className="text-xs font-medium text-gray-900 line-clamp-2 leading-tight">{product.name}{product.variant && " / "+product.variant.name}</p>
        <p className="text-sm font-bold text-gray-900 mt-1">{formatCurrency(product.selling_price)}</p>
        {product.track_stock && (
          <p className={`text-[10px] mt-0.5 ${product.stock_quantity <= 5 ? "text-red-500" : "text-gray-400"}`}>
            {outOfStock ? "Out of stock" : `${product.stock_quantity} left`}
          </p>
        )}
      </div>

      {/* Out of stock overlay */}
      {outOfStock && (
        <div className="absolute inset-0 rounded-xl flex items-center justify-center bg-white/60">
          <span className="text-xs font-semibold text-red-500 bg-white px-2 py-1 rounded-full border border-red-200">Out of stock</span>
        </div>
      )}
    </button>
  );
}
