"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import {staffPickup} from "@/components/storefront/newline/pickup";
import Link from "next/link";
import {useRouter} from "next/navigation";
import { activateRegister } from "@/lib/store/register";
import { useCartStore } from "@/lib/store/cart-store";
import { useOfflineSync } from "@/lib/offline/useOfflineSync";
import ProductGrid from "@/components/pos/ProductGrid";
import Cart from "@/components/pos/Cart";
import CameraScanner from "@/components/pos/CameraScanner";
import { SessionGate, SessionBadge } from "@/components/pos/CashierSession";
import { Wifi, WifiOff, Camera, Archive, Keyboard } from "lucide-react";

const DEFAULT_POS_SETTINGS = {
  payment_cash_key: "F8",
  payment_card_key: "F9",
  payment_checkout_key: "F10",
  discount_key: "F4",
  hold_key: "F6",
  recall_key: "F7",
  camera_key: "F3",
  search_key: "F1",
  help_key: "F12",
  category_keys_enabled: true,
};

export default function PosTerminal(props) {
 const [phone,setPhone]=useState(null)
 const [ready,setReady]=useState(null)
 const {shopId,cashierId,locationId,cashierName}=props
 const key=[shopId,cashierId,locationId||"main"].join(":")
 useEffect(()=>{
  const screen=window.matchMedia("(max-width:767px)")
  setPhone(screen.matches)
  if(!screen.matches){activateRegister(key,locationId,cashierName);setReady(key)}
 },[key,locationId,cashierName])
 if(phone===null)return null
 if(phone)return <section className="p-6 max-w-md mx-auto">
 <h1 className="font-bold text-xl">POS terminal</h1>
 <p className="text-sm mt-3 mb-5">Open the register on a tablet or computer to process a sale. On your phone, you can review sales and manage orders.</p>
 <a className="block text-center rounded-xl p-3 bg-violet-600 text-white" href="/app">Mobile dashboard</a>
 <a className="block text-center p-3" href="/app/orders">View orders</a>
 </section>
 if(ready!==key)return null
 return <Register key={key} {...props}/>
}
function Register({ cashierId, locationId, products, linkedInventory, categories, shopId, cashierName, loyaltyProgram, posSettings }) {
  const router=useRouter();
 const pickup=useCartStore(s=>s.items.find(x=>x.pickupId)?.pickupId)
 const [pickupError,alertPickup]=useState("")
 useEffect(()=>{
 const id=new URLSearchParams(location.search).get("pickup")
 if(!id)return
 let live=true
 staffPickup("load",id).then(r=>{
 if(!live)return
 if(r.shopId!==shopId||!r.items?.length)return alertPickup("Pickup unavailable. Check the reservation.")
 if(useCartStore.getState().items.length)return alertPickup("Finish or hold the current sale, then reopen this pickup.")
 useCartStore.setState({items:r.items.map(x=>({...x,quantity:x.qty,pickupId:id})),customer:null,discount:null,selectedItemId:r.items[0].id})
 router.replace("/pos")
 }).catch(()=>alertPickup("Could not open pickup."))
 return ()=>{live=false}
 },[router,shopId])

  function refreshStock(){if(linkedInventory&&navigator.onLine)router.refresh()}
  useEffect(()=>{
    if(!linkedInventory)return
    const refresh=()=>{if(!document.hidden && navigator.onLine)router.refresh()}
    window.addEventListener("focus",refresh)
    const timer=setInterval(refresh,60000)
    return ()=>{clearInterval(timer);window.removeEventListener("focus",refresh)}
  },[router,linkedInventory])
  const available=useMemo(()=>linkedInventory?products.flatMap(p=>{
    const variants=p.product_variants?.filter(v=>v.shop_id===shopId&&v.is_active)
    if(!variants?.length)return [p]
    return variants.map(v=>({...p,variant:v,stock_quantity:v.stock_quantity,selling_price:v.selling_price,sku:v.sku,barcode:v.barcode}))
  }):products,[products,shopId,linkedInventory])
  const settings = useMemo(() => ({ ...DEFAULT_POS_SETTINGS, ...(posSettings ?? {}) }), [posSettings]);
  const heldOrders   = useCartStore(s => s.heldOrders);
  const recallOrder  = useCartStore(s => s.recallOrder);
  const deleteHeldOrder = useCartStore(s => s.deleteHeldOrder);
  const items        = useCartStore(s => s.items);

  const [showHeld,   setShowHeld]   = useState(false);
  const [showCart,   setShowCart]   = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [showHelp,   setShowHelp]   = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [syncToast,  setSyncToast]  = useState(null);

  const searchFocusRef  = useRef(null);
  const setSearchRef    = useRef(null); // ProductGrid exposes a setter for programmatic search

  // Offline sync
  const { isOnline, queueCount, syncing, queueCheckout,sync } = useOfflineSync({shopId,cashierId,locationId,
    onSynced: (order) => {
      refreshStock();
      setSyncToast(`Synced offline order ${order.order_number}`);
      setTimeout(() => setSyncToast(null), 4000);
    },
  });

  // Keyboard shortcuts
  useEffect(() => {
    const command = (detail) => window.dispatchEvent(new CustomEvent("pos-command", { detail }));
    const keyMatches = (e, key) => e.key.toLowerCase() === String(key).toLowerCase();

    function onKey(e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        if (e.key === "Escape") e.target.blur();
        return;
      }
      if (keyMatches(e, settings.search_key)) { e.preventDefault(); searchFocusRef.current?.(); }
      if (e.key === "F2") { e.preventDefault(); command({ type: "select", direction: 1 }); }
      if (keyMatches(e, settings.camera_key)) { e.preventDefault(); setShowCamera(true); }
      if (keyMatches(e, settings.discount_key)) { e.preventDefault(); command({ type: "discount" }); }
      if (keyMatches(e, settings.hold_key)) { e.preventDefault(); command({ type: "hold" }); }
      if (keyMatches(e, settings.recall_key)) { e.preventDefault(); setShowHeld(true); }
      if (keyMatches(e, settings.payment_cash_key)) { e.preventDefault(); command({ type: "pay", method: "cash" }); }
      if (keyMatches(e, settings.payment_card_key)) { e.preventDefault(); command({ type: "pay", method: "card" }); }
      if (keyMatches(e, settings.payment_checkout_key)) { e.preventDefault(); command({ type: "pay" }); }
      if (keyMatches(e, settings.help_key)) { e.preventDefault(); setShowHelp(true); }
      if (e.key === "ArrowUp") { e.preventDefault(); command({ type: "select", direction: -1 }); }
      if (e.key === "ArrowDown") { e.preventDefault(); command({ type: "select", direction: 1 }); }
      if (e.key === "+" || e.key === "=") { e.preventDefault(); command({ type: "qty", delta: 1 }); }
      if (e.key === "-" || e.key === "_") { e.preventDefault(); command({ type: "qty", delta: -1 }); }
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); command({ type: "remove" }); }
      if (e.ctrlKey && e.key.toLowerCase() === "n") { e.preventDefault(); command({ type: "new-sale" }); }
      if (e.ctrlKey && e.key.toLowerCase() === "l") { e.preventDefault(); command({ type: "clear" }); }
      if (settings.category_keys_enabled && /^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const next = idx === 0 ? "all" : categories[idx - 1]?.id;
        if (next) {
          e.preventDefault();
          setActiveCategory(next);
        }
      }
      if (e.key === "Escape") { setShowHeld(false); setShowCart(false); setShowCamera(false); setShowHelp(false); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [categories, settings]);

  function handleCameraScan(barcode) {
    setShowCamera(false);
    setSearchRef.current?.(barcode);
    searchFocusRef.current?.();
  }

  return (
    <SessionGate locationId={locationId} cashierName={cashierName}>
      {(pickup||pickupError)&&<div className="bg-yellow-100 text-slate-900 px-4 py-2">{pickupError||"Pickup #"+pickup.slice(0,8).toUpperCase()+" · Add fresh items before payment"}</div>}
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
                <kbd className="px-1.5 py-0.5 bg-gray-100 rounded font-mono">{settings.search_key}</kbd><span>Search</span>
                <kbd className="px-1.5 py-0.5 bg-gray-100 rounded font-mono">{settings.payment_cash_key}</kbd><span>Cash</span>
                <kbd className="px-1.5 py-0.5 bg-gray-100 rounded font-mono">{settings.payment_checkout_key}</kbd><span>Pay</span>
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
              ) : queueCount>0?<button onClick={sync} className="text-amber-800 bg-amber-100 rounded p-2 text-xs">{queueCount} unsynced · Retry</button>:null}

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

              <button onClick={() => setShowHelp(true)}
                className="hidden md:flex items-center justify-center text-gray-600 hover:text-gray-900 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                title={`Shortcut help (${settings.help_key})`}>
                <Keyboard className="w-4 h-4" />
              </button>

              {/* Mobile cart toggle */}
              <button data-guide="cart" onClick={() => setShowCart(true)}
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
            products={available}
            categories={categories}
            focusRef={searchFocusRef}
            setSearchRef={setSearchRef}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            posSettings={settings}
          />
        </div>

        {/* Right — cart (desktop) */}
        <div data-guide="cart" className="w-80 xl:w-96 hidden lg:flex flex-col bg-white shrink-0">
          <Cart cashierId={cashierId} locationId={locationId} shopId={shopId} onOrderComplete={refreshStock} isOnline={isOnline} queueCheckout={queueCheckout} loyaltyProgram={loyaltyProgram} />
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
                <Cart cashierId={cashierId} locationId={locationId} shopId={shopId} onOrderComplete={refreshStock} loyaltyProgram={loyaltyProgram} isOnline={isOnline} queueCheckout={queueCheckout} />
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
                    {items.length>0 && <p role="status" className="p-3 text-sm text-amber-900 bg-amber-100 rounded-xl">Finish or hold the current sale before recalling another.</p>}
                    {heldOrders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{order.label}</p>
                          <p className="text-xs text-gray-400">{order.items.length} items</p>
                        </div>
                        <div className="flex gap-2">
                          <button disabled={items.length>0} onClick={() => { recallOrder(order.id); setShowHeld(false); }}
                            className="text-sm font-medium px-3 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-700 transition-colors disabled:opacity-40">
                            Recall
                          </button>
                          <button onClick={() => {if(window.confirm("Delete this held sale? This cannot be undone."))deleteHeldOrder(order.id)}}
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

        {showHelp && (
          <ShortcutHelp settings={settings} onClose={() => setShowHelp(false)} />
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

function ShortcutHelp({ settings, onClose }) {
  const groups = [
    {
      title: "Sale flow",
      rows: [
        [settings.search_key, "Focus product search / barcode input"],
        ["Enter", "Add exact SKU, barcode, or product-name match"],
        [settings.payment_cash_key, "Open cash payment"],
        [settings.payment_card_key, "Open card payment"],
        [settings.payment_checkout_key, "Open payment"],
      ],
    },
    {
      title: "Cart",
      rows: [
        ["F2 / Up / Down", "Select cart line"],
        ["+ / -", "Increase or decrease selected quantity"],
        ["Delete", "Remove selected line"],
        [settings.discount_key, "Apply discount"],
        ["Ctrl+L", "Clear cart"],
      ],
    },
    {
      title: "Operations",
      rows: [
        [settings.hold_key, "Hold current sale"],
        [settings.recall_key, "Recall held sale"],
        [settings.camera_key, "Open camera scanner"],
        ["Ctrl+N", "New sale"],
        ["1-9", "Switch category tabs"],
      ],
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[86vh] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">POS shortcuts</h2>
            <p className="text-xs text-gray-500 mt-0.5">Built for fast cashier operation with minimal mouse use.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5">
          {groups.map((group) => (
            <div key={group.title} className="rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 font-semibold text-sm text-gray-900">{group.title}</div>
              <div className="divide-y divide-gray-100">
                {group.rows.map(([key, label]) => (
                  <div key={`${group.title}-${key}`} className="px-4 py-3">
                    <kbd className="inline-flex min-w-14 justify-center px-2 py-1 rounded-md bg-gray-900 text-white text-xs font-mono">{key}</kbd>
                    <p className="text-xs text-gray-500 mt-1.5">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
