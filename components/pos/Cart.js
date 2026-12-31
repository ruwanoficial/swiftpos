"use client";
import { User as UiUser } from "lucide-react";


import { useEffect, useState } from "react";
import { useCartStore } from "@/lib/store/cart-store";
import { formatCurrency } from "@/lib/utils/format";
import CartItem from "./CartItem";
import PaymentModal from "./PaymentModal";
import DiscountModal from "./DiscountModal";

export default function Cart({ cashierId, locationId, shopId, onOrderComplete, isOnline = true, queueCheckout, loyaltyProgram }) {
  const { items, discount, customer, clearCart, holdOrder, getSubtotal, getDiscountAmount, getTotal } = useCartStore();
  const adjustSelectedQuantity = useCartStore((s) => s.adjustSelectedQuantity);
  const removeSelectedItem = useCartStore((s) => s.removeSelectedItem);
  const selectNextItem = useCartStore((s) => s.selectNextItem);
  const [showPayment, setShowPayment] = useState(false);
  const [initialPaymentMethod, setInitialPaymentMethod] = useState("cash");
  const [showDiscount, setShowDiscount] = useState(false);
  const [holdLabel, setHoldLabel] = useState("");
  const [showHold, setShowHold] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);

  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const total = getTotal();
  const isEmpty = items.length === 0;

  useEffect(() => {
    function onCommand(e) {
      const { type, method, delta, direction } = e.detail ?? {};
      if (type === "pay" && !isEmpty) {
        setInitialPaymentMethod(method ?? "cash");
        setShowPayment(true);
      }
      if (type === "discount" && !isEmpty) setShowDiscount(true);
      if (type === "hold" && !isEmpty) setShowHold(true);
      if (type === "clear" && !isEmpty) clearCart();
      if (type === "qty") adjustSelectedQuantity(delta ?? 1);
      if (type === "remove") removeSelectedItem();
      if (type === "select") selectNextItem(direction ?? 1);
      if (type === "new-sale") {
        setLastOrder(null);
        if (!isEmpty) clearCart();
      }
    }

    window.addEventListener("pos-command", onCommand);
    return () => window.removeEventListener("pos-command", onCommand);
  }, [adjustSelectedQuantity, clearCart, isEmpty, removeSelectedItem, selectNextItem]);

  function handleHold() {
    const label = holdLabel.trim() || `Order ${Date.now()}`;
    holdOrder(label);
    setShowHold(false);
    setHoldLabel("");
  }

  function handleOrderComplete(order) {
    setLastOrder(order);
    setShowPayment(false);
    clearCart();
    onOrderComplete?.(order);
  }

  // Offline success screen
  if (lastOrder?.offline) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Saved offline</h2>
        <p className="text-gray-500 text-sm mb-1">{lastOrder.order_number}</p>
        <p className="text-2xl font-bold text-gray-900 mb-3">{formatCurrency(lastOrder.total)}</p>
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-5">
          This sale is saved on this device. Reconnect using this cashier account and location to sync it.
        </p>
        <button onClick={() => setLastOrder(null)}
          className="w-full bg-gray-900 text-white font-semibold py-3 rounded-xl hover:bg-gray-700 transition-colors">
          New sale
        </button>
      </div>
    );
  }

  // Online success screen
  if (lastOrder) {
    const waText = encodeURIComponent(
      `Receipt — ${lastOrder.order_number}\nTotal: ${formatCurrency(lastOrder.total)}\nThank you for your purchase!`
    );
    const customerPhone = lastOrder.customer_phone?.replace(/[^0-9]/g, "");
    const waUrl = customerPhone
      ? `https://wa.me/${customerPhone.startsWith("0") ? "94" + customerPhone.slice(1) : customerPhone}?text=${waText}`
      : `https://wa.me/?text=${waText}`;

    return (
      <div className="flex flex-col h-full items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Sale complete!</h2>
        <p className="text-gray-500 text-sm mb-1">{lastOrder.order_number}</p>
        <p className="text-2xl font-bold text-gray-900 mb-5">{formatCurrency(lastOrder.total)}</p>

        <div className="w-full space-y-2 mb-4">
          <a className="text-violet-700 underline mb-3" href={"/orders/"+lastOrder.id}>View saved order</a>
          <a href={waUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2.5 bg-[#25D366] hover:bg-[#20BD5C] text-white text-sm font-semibold rounded-xl transition-colors">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Send receipt via WhatsApp
          </a>
          <a href={`/orders/${lastOrder.id}`} target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2.5 border border-gray-300 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print receipt
          </a>
        </div>

        <button onClick={() => setLastOrder(null)}
          className="w-full bg-gray-900 text-white font-semibold py-3 rounded-xl hover:bg-gray-700 transition-colors">
          New sale
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 shrink-0">
          <h2 className="font-semibold text-gray-900">
            Cart {items.length > 0 && <span className="text-gray-400 font-normal text-sm">({items.length} items)</span>}
          </h2>
          {!isEmpty && (
            <button onClick={() => clearCart()} className="text-xs text-gray-400 hover:text-red-500 transition-colors">
              Clear all
            </button>
          )}
        </div>

        {/* Customer badge */}
        {customer && (
          <div className="px-3 py-2 bg-blue-50 border-b border-blue-100 flex items-center justify-between text-xs">
            <span className="text-blue-700 font-medium"><UiUser aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> {customer.name}</span>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12 px-4">
              <svg className="w-10 h-10 text-gray-200 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <p className="text-sm text-gray-400">Cart is empty</p>
              <p className="text-xs text-gray-300 mt-1">Tap a product to add it</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {items.map((item) => <CartItem key={item.id} item={item} />)}
            </div>
          )}
        </div>

        {/* Totals & actions */}
        {!isEmpty && (
          <div className="border-t border-gray-200 p-4 shrink-0 space-y-3">
            {/* Totals */}
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>
                    Discount {discount?.type === "percentage" ? `(${discount.value}%)` : ""}
                    <button onClick={() => setShowDiscount(true)} className="ml-1 text-gray-400 hover:text-gray-600 underline">edit</button>
                  </span>
                  <span>− {formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-gray-900 text-base pt-1 border-t border-gray-100">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setShowHold(true)}
                className="py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Hold
              </button>
              <button
                onClick={() => setShowDiscount(true)}
                className="py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                {discountAmount > 0 ? "Edit discount" : "Discount"}
              </button>
            </div>
            <button
              onClick={() => setShowPayment(true)}
              className="w-full py-3 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-700 transition-colors text-base"
            >
              Pay {formatCurrency(total)}
            </button>
          </div>
        )}
      </div>

      {/* Hold modal */}
      {showHold && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowHold(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Hold order</h2>
            <input
              value={holdLabel}
              onChange={(e) => setHoldLabel(e.target.value)}
              placeholder='Label e.g. "Table 5" (optional)'
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 mb-4"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && handleHold()}
            />
            <div className="flex gap-2">
              <button onClick={() => setShowHold(false)} className="flex-1 py-2 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Cancel</button>
              <button onClick={handleHold} className="flex-1 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700">Hold</button>
            </div>
          </div>
        </div>
      )}

      {showDiscount && <DiscountModal onClose={() => setShowDiscount(false)} />}

      {showPayment && (
        <PaymentModal
          cashierId={cashierId} locationId={locationId} shopId={shopId}
          onClose={() => setShowPayment(false)}
          onComplete={handleOrderComplete}
          isOnline={isOnline}
          queueCheckout={queueCheckout}
          loyaltyProgram={loyaltyProgram}
          initialMethod={initialPaymentMethod}
        />
      )}
    </>
  );
}
