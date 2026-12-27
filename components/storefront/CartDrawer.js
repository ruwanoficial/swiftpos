"use client";
import { ShoppingBag as UiShoppingBag, Package as UiPackage } from "lucide-react";


import Link from "next/link";
import { useStorefrontCart } from "@/lib/store/storefront-cart-store";
import { formatCurrency } from "@/lib/utils/format";

export default function CartDrawer({ slug }) {
  const { items, isOpen, closeCart, updateQuantity, removeItem, getTotal } = useStorefrontCart();

  if (!isOpen) return null;

  const total = getTotal();
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={closeCart} />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm flex flex-col shadow-2xl"
        style={{ backgroundColor: "var(--sf-bg-card)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--sf-border)" }}>
          <div>
            <h2 className="text-lg font-bold" style={{ color: "var(--sf-text)" }}>Your Cart</h2>
            {itemCount > 0 && (
              <p className="text-xs mt-0.5" style={{ color: "var(--sf-text-muted)" }}>{itemCount} item{itemCount !== 1 ? "s" : ""}</p>
            )}
          </div>
          <button onClick={closeCart}
            className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors hover:opacity-70"
            style={{ backgroundColor: "var(--sf-bg-soft)", color: "var(--sf-text-muted)" }}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4 text-4xl"
                style={{ backgroundColor: "var(--sf-primary-light)" }}>
                <UiShoppingBag aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>
              </div>
              <p className="font-semibold text-base mb-1" style={{ color: "var(--sf-text)" }}>Your cart is empty</p>
              <p className="text-sm mb-6" style={{ color: "var(--sf-text-muted)" }}>Add items to get started</p>
              <button onClick={closeCart}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
                style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}>
                Continue shopping
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3 p-3 rounded-2xl"
                  style={{ backgroundColor: "var(--sf-bg-soft)" }}>
                  {/* Thumbnail */}
                  <div className="w-16 h-16 rounded-xl shrink-0 overflow-hidden"
                    style={{ backgroundColor: "var(--sf-bg)" }}>
                    {item.image
                      ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-2xl"><UiPackage aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
                    }
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: "var(--sf-text)" }}>{item.name}</p>
                    {item.variantName && (
                      <p className="text-xs mt-0.5" style={{ color: "var(--sf-text-muted)" }}>{item.variantName}</p>
                    )}
                    <p className="text-sm font-bold mt-1" style={{ color: "var(--sf-primary)" }}>
                      {formatCurrency(item.price)}
                    </p>

                    {/* Quantity + remove */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center rounded-lg overflow-hidden"
                        style={{ border: "1px solid var(--sf-border)", backgroundColor: "var(--sf-bg-card)" }}>
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center text-base font-bold transition-colors hover:opacity-70"
                          style={{ color: "var(--sf-text)" }}>−</button>
                        <span className="w-7 text-center text-sm font-semibold" style={{ color: "var(--sf-text)" }}>
                          {item.quantity}
                        </span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center text-base font-bold transition-colors hover:opacity-70"
                          style={{ color: "var(--sf-text)" }}>+</button>
                      </div>
                      <button onClick={() => removeItem(item.id)}
                        className="text-xs font-medium transition-colors hover:opacity-70"
                        style={{ color: "var(--sf-text-muted)" }}>
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Line total */}
                  <div className="shrink-0 text-sm font-bold" style={{ color: "var(--sf-text)" }}>
                    {formatCurrency(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 space-y-3"
            style={{ borderTop: "1px solid var(--sf-border)", backgroundColor: "var(--sf-bg-card)" }}>
            {/* Subtotal */}
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium" style={{ color: "var(--sf-text-muted)" }}>Subtotal</span>
              <span className="text-xl font-bold" style={{ color: "var(--sf-text)" }}>{formatCurrency(total)}</span>
            </div>

            <Link href={`/store/${slug}/checkout`} onClick={closeCart}
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-bold text-base transition-all hover:opacity-90 hover:shadow-lg"
              style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}>
              Checkout
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>

            <button onClick={closeCart}
              className="w-full py-2 text-sm font-medium transition-opacity hover:opacity-70"
              style={{ color: "var(--sf-text-muted)" }}>
              Continue shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}
