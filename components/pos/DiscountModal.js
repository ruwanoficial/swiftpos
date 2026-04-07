"use client";

import { useState } from "react";
import { useCartStore } from "@/lib/store/cart-store";
import Button from "@/components/ui/Button";

export default function DiscountModal({ onClose }) {
  const { discount, setDiscount, clearDiscount, getSubtotal } = useCartStore();
  const [type, setType] = useState(discount?.type ?? "percentage");
  const [value, setValue] = useState(discount?.value?.toString() ?? "");

  const subtotal = getSubtotal();
  const preview = () => {
    const v = parseFloat(value);
    if (!v) return null;
    if (type === "percentage") return subtotal * (v / 100);
    return Math.min(v, subtotal);
  };

  function handleApply() {
    const v = parseFloat(value);
    if (!v || v <= 0) return;
    setDiscount({ type, value: v });
    onClose();
  }

  function handleRemove() {
    clearDiscount();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Apply discount</h2>

        {/* Type toggle */}
        <div className="flex rounded-lg border border-gray-200 p-1 mb-4">
          {["percentage", "fixed"].map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${
                type === t ? "bg-gray-900 text-white" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {t === "percentage" ? "Percentage %" : "Fixed Rs."}
            </button>
          ))}
        </div>

        {/* Value input */}
        <div className="relative mb-4">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
            {type === "percentage" ? "%" : "Rs."}
          </span>
          <input
            type="number"
            min="0"
            max={type === "percentage" ? 100 : undefined}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="0"
            className="w-full h-12 pl-10 pr-4 rounded-lg border border-gray-300 text-xl font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900"
            autoFocus
          />
        </div>

        {/* Preview */}
        {preview() !== null && (
          <p className="text-sm text-gray-500 mb-4 text-center">
            Discount: <span className="font-semibold text-red-600">− Rs. {preview().toFixed(2)}</span>
          </p>
        )}

        <div className="flex gap-2">
          {discount && (
            <Button variant="secondary" onClick={handleRemove} className="flex-1">Remove</Button>
          )}
          <Button onClick={handleApply} className="flex-1">Apply</Button>
        </div>
      </div>
    </div>
  );
}
