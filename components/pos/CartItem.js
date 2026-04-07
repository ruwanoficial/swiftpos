"use client";

import { useCartStore } from "@/lib/store/cart-store";
import { formatCurrency } from "@/lib/utils/format";

export default function CartItem({ item }) {
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  return (
    <div className="flex items-center gap-2 py-2.5 px-3 hover:bg-gray-50 group">
      {/* Name */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
        {item.variantName && (
          <p className="text-xs text-gray-400 truncate">{item.variantName}</p>
        )}
        <p className="text-xs text-gray-500">{formatCurrency(item.price)} each</p>
      </div>

      {/* Quantity controls */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => updateQuantity(item.id, item.quantity - 1)}
          className="w-6 h-6 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 font-bold text-sm transition-colors"
        >
          −
        </button>
        <span className="w-7 text-center text-sm font-semibold text-gray-900">{item.quantity}</span>
        <button
          onClick={() => updateQuantity(item.id, item.quantity + 1)}
          className="w-6 h-6 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 font-bold text-sm transition-colors"
        >
          +
        </button>
      </div>

      {/* Line total */}
      <div className="w-20 text-right shrink-0">
        <p className="text-sm font-semibold text-gray-900">{formatCurrency(item.price * item.quantity)}</p>
      </div>

      {/* Remove */}
      <button
        onClick={() => removeItem(item.id)}
        className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all ml-1"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
