"use client";
import { Banknote as UiBanknote, CreditCard as UiCreditCard, Landmark as UiLandmark, Smartphone as UiSmartphone, TriangleAlert as UiTriangleAlert } from "lucide-react";


import { useState, useCallback, useRef } from "react";
import { useCartStore } from "@/lib/store/cart-store";
import { formatCurrency } from "@/lib/utils/format";
import { X, Plus, Trash2, Tag, Star, CheckCircle2, Loader2 } from "lucide-react";

const METHODS = [
  { id: "cash",          label: "Cash",          icon: <UiBanknote aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> },
  { id: "card",          label: "Card",          icon: <UiCreditCard aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> },
  { id: "bank_transfer", label: "Bank Transfer", icon: <UiLandmark aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> },
  { id: "online",        label: "Online",        icon: <UiSmartphone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> },
];

const QUICK_CASH = [500, 1000, 2000, 5000];

export default function PaymentModal({ cashierId, locationId, onClose, onComplete, shopId, isOnline = true, queueCheckout, loyaltyProgram, initialMethod = "cash" }) {
  const { items, discount, customer, getTotal, getSubtotal, getDiscountAmount } = useCartStore();

  const baseTotal = getTotal();

  // Coupon state
  const [couponCode, setCouponCode] = useState("");
  const [couponData, setCouponData] = useState(null); // { id, code, discountAmount }
  const [couponError, setCouponError] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  // Loyalty state
  const [pointsToRedeem, setPointsToRedeem] = useState(0);
  const customerPoints = customer?.points_balance ?? 0;
  const pointsDiscount = loyaltyProgram?.is_active && pointsToRedeem > 0
    ? pointsToRedeem / (loyaltyProgram.points_per_rupee ?? 10)
    : 0;

  const couponDiscount = couponData?.discountAmount ?? 0;
  const totalDiscount = couponDiscount + pointsDiscount;
  const total = Math.max(0, baseTotal - totalDiscount);

  // splits: [{id, method, amount (string)}]
  const [splits, setSplits] = useState([{ id: 1, method: initialMethod, amount: "" }]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const paidSoFar = splits.reduce((s, p) => s + (parseFloat(p.amount) || 0), 0);
  const remaining = Math.max(0, total - paidSoFar);
  const isSplit = splits.length > 1;

  const firstSplit = splits[0];
  const cashGiven = parseFloat(firstSplit.amount) || 0;
  const change = !isSplit && firstSplit.method === "cash" && cashGiven > total
    ? cashGiven - total
    : 0;

  const canPay = (() => {
    if (splits.some(s => !s.amount || parseFloat(s.amount) <= 0)) return false;
    const cash=splits.filter(s=>s.method==="cash").reduce((sum,s)=>sum+Number(s.amount),0)
    const changeCents=Math.round(paidSoFar*100)-Math.round(total*100)
    return changeCents>=0 && changeCents<=Math.round(cash*100);
  })();

  function updateSplit(id, key, value) {
    setSplits(prev => prev.map(s => s.id === id ? { ...s, [key]: value } : s));
  }

  function addSplit() {
    const usedMethods = splits.map(s => s.method);
    const nextMethod = METHODS.find(m => !usedMethods.includes(m.id))?.id ?? "cash";
    setSplits(prev => [...prev, { id: Date.now(), method: nextMethod, amount: remaining > 0 ? remaining.toFixed(2) : "" }]);
  }

  function removeSplit(id) {
    if (splits.length === 1) return;
    setSplits(prev => prev.filter(s => s.id !== id));
  }

  function fillRemaining(id) {
    const otherPaid = splits.filter(s => s.id !== id).reduce((s, p) => s + (parseFloat(p.amount) || 0), 0);
    updateSplit(id, "amount", Math.max(0, total - otherPaid).toFixed(2));
  }

  function setQuickCash(amt) {
    const rounded = amt >= total ? amt : Math.ceil(total / amt) * amt;
    updateSplit(firstSplit.id, "amount", rounded.toFixed(2));
  }

  async function applyCoupon() {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError(null);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode.trim(),
          orderTotal: baseTotal,
          customerId: customer?.id ?? null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Invalid coupon");
      setCouponData({ id: data.coupon.id, code: data.coupon.code, discountAmount: data.discountAmount });
    } catch (err) {
      setCouponError(err.message);
    } finally {
      setCouponLoading(false);
    }
  }

  function removeCoupon() {
    setCouponData(null);
    setCouponCode("");
    setCouponError(null);
  }

  const maxPointsRedeemable = loyaltyProgram?.is_active
    ? Math.min(
        customerPoints,
        Math.floor(baseTotal * (loyaltyProgram.points_per_rupee ?? 10)) // can't exceed total
      )
    : 0;

  const saleKey=useRef(null);
  async function handlePay() {
    if(processing||!canPay)return;
    saleKey.current??=crypto.randomUUID();
    setProcessing(true);
    setError(null);

    const payments = splits.map(s => ({ method: s.method, amount: parseFloat(s.amount) || 0 }));
    const cashSplit = payments.find(p => p.method === "cash");
    const totalPaid = payments.reduce((s, p) => s + p.amount, 0);
    const changeAmount = cashSplit ? Math.max(0, totalPaid - total) : 0;

    const payload = {
      shopId,cashierId,locationId,checkoutKey:saleKey.current,pickupId:items.find(x=>x.pickupId)?.pickupId,
      items,
      discount: discount ?? null,
      customerId: customer?.id ?? null,
      payments,
      paymentMethod: payments[0].method,
      amountPaid: totalPaid,
      changeAmount,
      subtotal: getSubtotal(),
      discountAmount: getDiscountAmount(),
      total,
      // Coupon
      couponId: couponData?.id ?? null,
      couponCode: couponData?.code ?? null,
      couponDiscount,
      // Loyalty
      pointsRedeemed: pointsToRedeem,
      pointsDiscount,
    };

    if(!isOnline&&payload.pickupId){setError("Connect to complete a pickup.");setProcessing(false);return}
    if (!isOnline) {
      try {
        await queueCheckout(payload);
        onComplete({ id: `offline-${Date.now()}`, order_number: `OFFLINE-${Date.now().toString().slice(-6)}`, total, offline: true });
      } catch {
        setError("Failed to save offline order. Please try again.");
        setProcessing(false);
      }
      return;
    }

    try {
      const res = await fetch("/api/pos/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok||!data.order?.id||!data.order?.order_number) throw new Error(data.error ?? "Check Orders before retrying.");
      onComplete(data.order);
    } catch (err) {
      setError(err.message);
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full sm:max-w-md max-h-[95vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Payment</h2>
            <p className="text-xs text-gray-500 mt-0.5">Total: <strong className="text-gray-900">{formatCurrency(total)}</strong></p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-4 space-y-4">

          {/* Summary */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span><span>{formatCurrency(getSubtotal())}</span>
            </div>
            {getDiscountAmount() > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Cart Discount</span><span>−{formatCurrency(getDiscountAmount())}</span>
              </div>
            )}
            {couponDiscount > 0 && (
              <div className="flex justify-between text-pink-600">
                <span>Coupon ({couponData.code})</span><span>−{formatCurrency(couponDiscount)}</span>
              </div>
            )}
            {pointsDiscount > 0 && (
              <div className="flex justify-between text-yellow-600">
                <span>Points Redemption</span><span>−{formatCurrency(pointsDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-gray-900 text-base pt-1.5 border-t border-gray-200">
              <span>Total</span><span>{formatCurrency(total)}</span>
            </div>
          </div>

          {/* Coupon code */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" /> Coupon Code
            </p>
            {couponData ? (
              <div className="flex items-center justify-between bg-pink-50 border border-pink-200 rounded-xl px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-pink-500 shrink-0" />
                  <span className="font-mono font-bold text-pink-700">{couponData.code}</span>
                  <span className="text-sm text-pink-600">−{formatCurrency(couponData.discountAmount)}</span>
                </div>
                <button onClick={removeCoupon} className="text-pink-400 hover:text-pink-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  value={couponCode}
                  onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(null); }}
                  onKeyDown={e => e.key === "Enter" && applyCoupon()}
                  placeholder="Enter coupon code"
                  className="flex-1 h-10 px-4 rounded-xl border border-gray-200 bg-white text-sm font-mono uppercase tracking-wider text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
                <button onClick={applyCoupon} disabled={!couponCode.trim() || couponLoading}
                  className="h-10 px-4 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-700 disabled:opacity-40 transition-colors flex items-center gap-1.5">
                  {couponLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Apply"}
                </button>
              </div>
            )}
            {couponError && <p className="text-xs text-red-500 mt-1.5">{couponError}</p>}
          </div>

          {/* Loyalty points */}
          {loyaltyProgram?.is_active && customer && customerPoints > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5" /> Loyalty Points — {customer.full_name}
              </p>
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-yellow-800">Available: <strong>{customerPoints} pts</strong></span>
                  {pointsToRedeem > 0 && (
                    <span className="text-yellow-700 font-semibold">−{formatCurrency(pointsDiscount)}</span>
                  )}
                </div>
                <input
                  type="range"
                  min={0}
                  max={maxPointsRedeemable}
                  step={loyaltyProgram.points_per_rupee ?? 10}
                  value={pointsToRedeem}
                  onChange={e => setPointsToRedeem(Number(e.target.value))}
                  className="w-full accent-yellow-500"
                />
                <div className="flex items-center justify-between text-xs text-yellow-700">
                  <span>0 pts</span>
                  <span className="font-medium">
                    {pointsToRedeem > 0
                      ? `Redeeming ${pointsToRedeem} pts = Rs. ${pointsDiscount.toFixed(2)} off`
                      : "Slide to redeem points"
                    }
                  </span>
                  <span>{maxPointsRedeemable} pts</span>
                </div>
                {pointsToRedeem > 0 && (
                  <button onClick={() => setPointsToRedeem(0)}
                    className="text-xs text-yellow-600 hover:text-yellow-800 underline">
                    Don't redeem
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Payment splits */}
          <div className="space-y-3">
            {splits.map((split, idx) => (
              <PaymentSplit
                key={split.id}
                split={split}
                index={idx}
                isSplit={isSplit}
                remaining={remaining}
                total={total}
                splits={splits}
                onChange={(key, val) => updateSplit(split.id, key, val)}
                onRemove={() => removeSplit(split.id)}
                onFillRemaining={() => fillRemaining(split.id)}
                onSetQuickCash={idx === 0 && !isSplit ? setQuickCash : null}
              />
            ))}
          </div>

          {splits.length < 4 && remaining > 0.01 && (
            <button onClick={addSplit}
              className="flex items-center gap-2 w-full py-2.5 rounded-xl border border-dashed border-gray-300 text-sm font-medium text-gray-500 hover:border-gray-400 hover:text-gray-700 transition-colors">
              <Plus className="w-4 h-4" />
              Add another payment method
            </button>
          )}

          {isSplit && (
            <div className={`rounded-xl p-3 text-center text-sm font-semibold ${
              remaining <= 0.01 ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"
            }`}>
              {remaining <= 0.01 ? "✓ Fully paid" : `Remaining: ${formatCurrency(remaining)}`}
            </div>
          )}

          {!isSplit && firstSplit.method === "cash" && change > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
              <p className="text-xs text-green-600 font-medium uppercase tracking-wide">Change to return</p>
              <p className="text-3xl font-bold text-green-700 mt-1">{formatCurrency(change)}</p>
            </div>
          )}

          {!isOnline && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs text-amber-700 font-medium flex items-center gap-2">
              <span><UiTriangleAlert aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span> You are offline. Sale will be saved locally and synced when reconnected.
            </div>
          )}

          {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        </div>

        <div className="px-6 pb-6 pt-3 border-t border-gray-100 shrink-0">
          <button onClick={handlePay} disabled={!canPay || processing}
            className="w-full h-13 py-3.5 bg-gray-900 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-base rounded-xl transition-colors">
            {processing ? "Processing…" : `Charge ${formatCurrency(total)}`}
          </button>
        </div>
      </div>
    </div>
  );
}

function PaymentSplit({ split, index, isSplit, remaining, total, splits, onChange, onRemove, onFillRemaining, onSetQuickCash }) {
  const usedMethods = splits.filter(s => s.id !== split.id).map(s => s.method);
  const availableMethods = METHODS.filter(m => !usedMethods.includes(m.id));

  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden">
      <div className="flex gap-0 border-b border-gray-100">
        {availableMethods.map((m) => (
          <button key={m.id} onClick={() => onChange("method", m.id)}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition-colors ${
              split.method === m.id ? "bg-gray-900 text-white" : "text-gray-500 hover:bg-gray-50"
            }`}>
            <span className="text-base">{m.icon}</span>
            {m.label}
          </button>
        ))}
      </div>

      <div className="p-3 space-y-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">Rs.</span>
            <input
              type="number" inputMode="decimal"
              value={split.amount}
              onChange={e => onChange("amount", e.target.value)}
              placeholder="0.00"
              autoFocus={index === 0}
              className="w-full h-11 pl-10 pr-3 rounded-xl border border-gray-200 text-lg font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>
          {isSplit && (
            <button onClick={onFillRemaining}
              className="shrink-0 h-11 px-3 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors whitespace-nowrap">
              Fill {formatCurrency(remaining)}
            </button>
          )}
          {isSplit && (
            <button onClick={onRemove}
              className="shrink-0 h-11 w-11 flex items-center justify-center rounded-xl border border-red-100 text-red-400 hover:bg-red-50 transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {onSetQuickCash && split.method === "cash" && (
          <div className="grid grid-cols-5 gap-1.5">
            {QUICK_CASH.map(amt => (
              <button key={amt} onClick={() => onSetQuickCash(amt)}
                className="py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-700 transition-colors">
                {amt >= 1000 ? `${amt/1000}k` : amt}
              </button>
            ))}
            <button onClick={() => onChange("amount", total.toFixed(2))}
              className="py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-700 transition-colors">
              Exact
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
