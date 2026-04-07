"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useCartStore } from "@/lib/store/cart-store";
import { useOfflineSync } from "@/lib/offline/useOfflineSync";
import ProductGrid from "@/components/pos/ProductGrid";
import Cart from "@/components/pos/Cart";
import CameraScanner from "@/components/pos/CameraScanner";
import { SessionGate, SessionBadge } from "@/components/pos/CashierSession";
import { Wifi, WifiOff, Camera, Archive } from "lucide-react";

export default function PosTerminal({ products, categories, shopId, cashierName, loyaltyProgram }) {
  const heldOrders   = useCartStore(s => s.heldOrders);
  const recallOrder  = useCartStore(s => s.recallOrder);
  const deleteHeldOrder = useCartStore(s => s.deleteHeldOrder);
  const items        = useCartStore(s => s.items);

  const [showHeld,   setShowHeld]   = useState(false);
  const [showCart,   setShowCart]   = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [syncToast,  setSyncToast]  = useState(null);

  const searchFocusRef  = useRef(null);
  const setSearchRef    = useRef(null); // ProductGrid exposes a setter for programmatic search

  // Offline sync
  const { isOnline, queueCount, syncing, queueCheckout } = useOfflineSync({
    onSynced: (order) => {
      setSyncToast(`Synced offline order ${order.order_number}`);
      setTimeout(() => setSyncToast(null), 4000);
    },
  });

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        if (e.key === "Escape") e.target.blur();
        return;
      }
      if (e.key === "F1") { e.preventDefault(); searchFocusRef.current?.(); }
      if (e.key === "F2") { e.preventDefault(); setShowHeld(true); }
      if (e.key === "F3") { e.preventDefault(); setShowCamera(true); }
      if (e.key === "Escape") { setShowHeld(false); setShowCart(false); setShowCamera(false); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function handleCameraScan(barcode) {
    setShowCamera(false);
    setSearchRef.current?.(barcode);
    searchFocusRef.current?.();
  }

  return (
    <SessionGate cashierName={cashierName}>
      <div className="flex h-full bg-gray-100 overflow-hidden">

        {/* Left — product grid */}
        <div className="flex-1 flex flex-col min-w-0 bg-white border-r border-gray-200">

          {/* POS topbar */}
          <div className="flex items-center justify-between px-4 h-12 border-b border-gray-200 shrink-0 bg-white">
            <Link href="/dashboard" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Dashboard
            </Link>

            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-gray-900">POS Terminal</span>
              <div className="hidden md:flex items-center gap-2 text-[10px] text-gray-400">
                <kbd className="px-1.5 py-0.5 bg-gray-100 rounded font-mono">F1</kbd><span>Search</span>
                <kbd className="px-1.5 py-0.5 bg-gray-100 rounded font-mono">F2</kbd><span>Held</span>
                <kbd className="px-1.5 py-0.5 bg-gray-100 rounded font-mono">F3</kbd><span>Camera</span>
                <kbd className="px-1.5 py-0.5 bg-gray-100 rounded font-mono">Esc</kbd><span>Close</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Session badge */}
              <SessionBadge />

              {/* Offline indicator */}
              {!isOnline ? (
                <span className="flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 px-2 py-1 rounded-lg">
                  <WifiOff className="w-3.5 h-3.5" />
                  Offline{queueCount > 0 ? ` (${queueCount} queued)` : ""}
                </span>
              ) : syncing ? (
                <span className="flex items-center gap-1 text-xs font-medium text-blue-700 bg-blue-50 px-2 py-1 rounded-lg">
                  <Wifi className="w-3.5 h-3.5 animate-pulse" />
                  Syncing…
                </span>
              ) : null}

              {/* Camera scanner button */}
              <button onClick={() => setShowCamera(true)}
                className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors"
                title="Scan barcode with camera (F3)">
                <Camera className="w-4 h-4" />
              </button>

              {/* Held orders button */}
              <button onClick={() => setShowHeld(true)}
                className="relative flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors"
                title="Held orders (F2)">
                <Archive className="w-4 h-4" />
                Held
                {heldOrders.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {heldOrders.length}
                  </span>
                )}
              </button>

              {/* Mobile cart toggle */}
              <button onClick={() => setShowCart(true)}
                className="relative lg:hidden flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 px-2 py-1 rounded-lg hover:bg-gray-100">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {items.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-gray-900 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {items.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          <ProductGrid
            products={products}
            categories={categories}
            focusRef={searchFocusRef}
            setSearchRef={setSearchRef}
          />
        </div>

        {/* Right — cart (desktop) */}
        <div className="w-80 xl:w-96 hidden lg:flex flex-col bg-white shrink-0">
          <Cart shopId={shopId} isOnline={isOnline} queueCheckout={queueCheckout} loyaltyProgram={loyaltyProgram} />
        </div>

        {/* Mobile cart drawer */}
        {showCart && (
          <>
            <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setShowCart(false)} />
            <div className="fixed inset-y-0 right-0 z-50 w-80 bg-white shadow-xl lg:hidden flex flex-col">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                <span className="font-semibold text-gray-900">Cart</span>
                <button onClick={() => setShowCart(false)} className="text-gray-400 hover:text-gray-600">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <Cart shopId={shopId} onOrderComplete={() => setShowCart(false)} isOnline={isOnline} queueCheckout={queueCheckout} />
              </div>
            </div>
          </>
        )}

        {/* Held orders modal */}
        {showHeld && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40" onClick={() => setShowHeld(false)} />
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[80vh] flex flex-col">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">Held orders</h2>
                <button onClick={() => setShowHeld(false)} className="text-gray-400 hover:text-gray-600">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {heldOrders.length === 0 ? (
                  <p className="text-center text-gray-400 text-sm py-8">No held orders</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {heldOrders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{order.label}</p>
                          <p className="text-xs text-gray-400">{order.items.length} items</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => { recallOrder(order.id); setShowHeld(false); }}
                            className="text-sm font-medium px-3 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-700 transition-colors">
                            Recall
                          </button>
                          <button onClick={() => deleteHeldOrder(order.id)}
                            className="text-sm text-red-500 hover:text-red-700 px-2 py-1.5 rounded-lg hover:bg-red-50 transition-colors">
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Camera barcode scanner */}
        {showCamera && (
          <CameraScanner
            onDetected={handleCameraScan}
            onClose={() => setShowCamera(false)}
          />
        )}

        {/* Offline sync toast */}
        {syncToast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white text-sm font-medium px-5 py-2.5 rounded-xl shadow-xl flex items-center gap-2">
            <Wifi className="w-4 h-4 text-green-400" />
            {syncToast}
          </div>
        )}
      </div>
    </SessionGate>
  );
}
