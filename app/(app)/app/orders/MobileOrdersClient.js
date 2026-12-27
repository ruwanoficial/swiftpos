"use client";
import { Banknote as UiBanknote, CreditCard as UiCreditCard, Landmark as UiLandmark, Smartphone as UiSmartphone, Wallet as UiWallet } from "lucide-react";


import { useState, useMemo, useEffect, useCallback } from "react";
import { formatCurrency } from "@/lib/utils/format";
import { format, isToday, isYesterday, startOfDay } from "date-fns";
import { createClient } from "@/lib/supabase/client";
import {
  ShoppingBag, Globe, Search, X, ChevronRight,
  Loader2, Package, CreditCard, Phone, MapPin,
  Truck, CheckCircle, Clock, XCircle, RotateCcw,
} from "lucide-react";

// ── Constants ─────────────────────────────────────────────────

const POS_STATUSES = ["all", "completed", "refunded", "partially_refunded", "cancelled"];
const SF_STATUSES  = ["all", "pending", "confirmed", "preparing", "ready", "delivered", "cancelled"];

const STATUS_STYLE = {
  completed:          "bg-green-500/15 text-green-400",
  pending:            "bg-amber-500/15 text-amber-400",
  confirmed:          "bg-blue-500/15  text-blue-400",
  preparing:          "bg-violet-500/15 text-violet-400",
  ready:              "bg-cyan-500/15  text-cyan-400",
  delivered:          "bg-green-500/15 text-green-400",
  refunded:           "bg-rose-500/15  text-rose-400",
  partially_refunded: "bg-orange-500/15 text-orange-400",
  cancelled:          "bg-gray-500/15  text-gray-400",
};

const SF_STATUS_FLOW = {
  pending:   { next: "confirmed",  label: "Confirm Order", icon: CheckCircle, color: "bg-blue-600" },
  confirmed: { next: "preparing",  label: "Start Preparing", icon: Package, color: "bg-violet-600" },
  preparing: { next: "ready",      label: "Mark Ready", icon: CheckCircle, color: "bg-cyan-600" },
  ready:     { next: "delivered",  label: "Mark Delivered", icon: Truck, color: "bg-green-600" },
};

const PAYMENT_ICONS = {
  cash: <UiBanknote aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, card: <UiCreditCard aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, bank_transfer: <UiLandmark aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, payhere: <UiSmartphone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, cod: <UiBanknote aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>,
};

function statusLabel(s) {
  if (s === "partially_refunded") return "Part. Refund";
  return (s ?? "—").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

function dateGroup(ts) {
  const d = new Date(ts);
  if (isToday(d))     return "Today";
  if (isYesterday(d)) return "Yesterday";
  return format(d, "MMMM d, yyyy");
}

// ── Summary Strip ─────────────────────────────────────────────

function SummaryStrip({ todayRevenue, todayOrders, pendingOnline, tab }) {
  if (tab === "pos") {
    return (
      <div className="flex gap-2 mb-4">
        <div className="flex-1 bg-[#1a1a1a] rounded-2xl px-4 py-3">
          <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-widest">Today's Sales</p>
          <p className="text-lg font-bold text-white mt-0.5">{formatCurrency(todayRevenue)}</p>
        </div>
        <div className="flex-1 bg-[#1a1a1a] rounded-2xl px-4 py-3">
          <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-widest">Orders Today</p>
          <p className="text-lg font-bold text-white mt-0.5">{todayOrders}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex gap-2 mb-4">
      <div className="flex-1 bg-[#1a1a1a] rounded-2xl px-4 py-3">
        <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-widest">Pending</p>
        <p className={`text-lg font-bold mt-0.5 ${pendingOnline > 0 ? "text-amber-400" : "text-white"}`}>
          {pendingOnline} orders
        </p>
      </div>
      <div className="flex-1 bg-[#1a1a1a] rounded-2xl px-4 py-3">
        <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-widest">Period</p>
        <p className="text-lg font-bold text-white mt-0.5">Last 30d</p>
      </div>
    </div>
  );
}

// ── Order Card ────────────────────────────────────────────────

function OrderCard({ order, isStorefront, onTap }) {
  const ts   = order.completed_at ?? order.created_at;
  const name = isStorefront ? order.customer_name : order.customers?.name;
  const styleCls = STATUS_STYLE[order.status] ?? "bg-gray-500/15 text-gray-400";
  const needsAction = isStorefront && order.status === "pending";

  return (
    <button
      onClick={() => onTap(order)}
      className={`w-full text-left bg-[#1a1a1a] rounded-2xl p-4 flex items-center gap-3 transition-all active:scale-[0.98] ${
        needsAction ? "border border-amber-500/30" : ""
      }`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
        isStorefront ? "bg-blue-500/10" : "bg-violet-500/10"
      }`}>
        {isStorefront
          ? <Globe className="w-5 h-5 text-blue-400" />
          : <ShoppingBag className="w-5 h-5 text-violet-400" />
        }
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-bold text-white">#{order.order_number}</p>
          {needsAction && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 animate-pulse">
              NEW
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
          {name && <p className="text-xs text-gray-400">{name}</p>}
          {name && ts && <span className="text-gray-700">·</span>}
          {ts && <p className="text-xs text-gray-600">{format(new Date(ts), "h:mm a")}</p>}
          {isStorefront && order.delivery_method && (
            <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${
              order.delivery_method === "delivery" ? "bg-indigo-500/15 text-indigo-400" : "bg-gray-500/15 text-gray-500"
            }`}>
              {order.delivery_method === "delivery" ? "Delivery" : "Pickup"}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
        <p className="text-sm font-bold text-white">{formatCurrency(order.total)}</p>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${styleCls}`}>
          {statusLabel(order.status)}
        </span>
      </div>
    </button>
  );
}

// ── POS Order Detail Sheet ────────────────────────────────────

function PosOrderSheet({ order, shop, onClose }) {
  const [items, setItems]       = useState(null);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const [{ data: itms }, { data: pays }] = await Promise.all([
        supabase.from("order_items").select("*").eq("order_id", order.id).order("created_at"),
        supabase.from("payments").select("*").eq("order_id", order.id),
      ]);
      if (!cancelled) { setItems(itms ?? []); setPayments(pays ?? []); }
    })();
    return () => { cancelled = true; };
  }, [order.id]);

  const styleCls = STATUS_STYLE[order.status] ?? "bg-gray-500/15 text-gray-400";

  return (
    <Sheet onClose={onClose}>
      {/* Handle + header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-violet-400" />
            <span className="text-sm font-bold text-white">#{order.order_number}</span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${styleCls}`}>
              {statusLabel(order.status)}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {format(new Date(order.completed_at), "MMM d, yyyy · h:mm a")}
          </p>
        </div>
        <button onClick={onClose} className="text-gray-600 hover:text-gray-300 p-1">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Customer */}
      {order.customers?.name ? (
        <InfoCard icon={<Phone className="w-3.5 h-3.5 text-violet-400" />} label="Customer">
          <p className="text-sm font-semibold text-white">{order.customers.name}</p>
          {order.customers.phone && <p className="text-xs text-gray-500">{order.customers.phone}</p>}
        </InfoCard>
      ) : (
        <InfoCard icon={<Phone className="w-3.5 h-3.5 text-gray-500" />} label="Customer">
          <p className="text-sm text-gray-500">Walk-in</p>
        </InfoCard>
      )}

      {/* Items */}
      <SectionTitle>Items {items !== null && `· ${items.length}`}</SectionTitle>
      {items === null ? (
        <div className="flex justify-center py-6">
          <Loader2 className="w-5 h-5 text-violet-500 animate-spin" />
        </div>
      ) : (
        <div className="bg-[#222] rounded-2xl overflow-hidden mb-4">
          <div className="divide-y divide-white/5">
            {items.map(item => (
              <div key={item.id} className="flex justify-between px-4 py-3">
                <div className="min-w-0 mr-3">
                  <p className="text-sm text-white font-medium leading-snug">{item.product_name}</p>
                  {item.variant_name && (
                    <p className="text-xs text-gray-500 mt-0.5">{item.variant_name}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-0.5">
                    {formatCurrency(item.unit_price)} × {item.quantity}
                    {Number(item.discount_amount) > 0 && (
                      <span className="ml-1.5 text-green-400">−{formatCurrency(item.discount_amount)}</span>
                    )}
                  </p>
                </div>
                <span className="text-sm font-semibold text-white whitespace-nowrap self-start">
                  {formatCurrency(item.total)}
                </span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="border-t border-white/5 px-4 py-3 space-y-1.5 bg-black/20">
            <TotalRow label="Subtotal" value={formatCurrency(order.subtotal)} />
            {Number(order.discount_amount) > 0 && (
              <TotalRow label="Discount" value={`−${formatCurrency(order.discount_amount)}`} green />
            )}
            {Number(order.tax_amount) > 0 && (
              <TotalRow label={shop?.tax_name ?? "Tax"} value={formatCurrency(order.tax_amount)} />
            )}
            <TotalRow label="Total" value={formatCurrency(order.total)} bold />
          </div>
        </div>
      )}

      {/* Payment */}
      {payments.length > 0 && (
        <>
          <SectionTitle>Payment</SectionTitle>
          <div className="bg-[#222] rounded-2xl divide-y divide-white/5 mb-4">
            {payments.map(p => (
              <div key={p.id} className="flex justify-between items-center px-4 py-3">
                <span className="text-sm text-gray-300 capitalize">
                  {PAYMENT_ICONS[p.method] ?? <UiWallet aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} {p.method.replace(/_/g, " ")}
                </span>
                <span className="text-sm font-semibold text-white">{formatCurrency(p.amount)}</span>
              </div>
            ))}
            {Number(order.change_amount) > 0 && (
              <div className="flex justify-between items-center px-4 py-2.5">
                <span className="text-xs text-gray-500">Change given</span>
                <span className="text-xs text-gray-500">{formatCurrency(order.change_amount)}</span>
              </div>
            )}
          </div>
        </>
      )}

      {/* Notes */}
      {order.notes && (
        <>
          <SectionTitle>Notes</SectionTitle>
          <p className="text-sm text-gray-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-3 mb-4">
            {order.notes}
          </p>
        </>
      )}
    </Sheet>
  );
}

// ── Storefront Order Detail Sheet ─────────────────────────────

function StorefrontOrderSheet({ order, onClose, onStatusUpdate }) {
  const [updating, setUpdating] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const styleCls = STATUS_STYLE[order.status] ?? "bg-gray-500/15 text-gray-400";
  const nextStep = SF_STATUS_FLOW[order.status];

  const items = Array.isArray(order.items) ? order.items : [];

  async function advanceStatus() {
    if (!nextStep) return;
    setUpdating(true);
    const supabase = createClient();
    await supabase
      .from("storefront_orders")
      .update({ status: nextStep.next, updated_at: new Date().toISOString() })
      .eq("id", order.id);
    setUpdating(false);
    onStatusUpdate(order.id, nextStep.next);
    onClose();
  }

  async function cancelOrder() {
    setCancelling(true);
    const supabase = createClient();
    await supabase
      .from("storefront_orders")
      .update({ status: "cancelled", updated_at: new Date().toISOString() })
      .eq("id", order.id);
    setCancelling(false);
    onStatusUpdate(order.id, "cancelled");
    onClose();
  }

  return (
    <Sheet onClose={onClose}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-bold text-white">#{order.order_number}</span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${styleCls}`}>
              {statusLabel(order.status)}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {format(new Date(order.created_at), "MMM d, yyyy · h:mm a")}
          </p>
        </div>
        <button onClick={onClose} className="text-gray-600 hover:text-gray-300 p-1">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Status progress dots */}
      <StatusStepper status={order.status} />

      {/* Customer info */}
      <InfoCard icon={<Phone className="w-3.5 h-3.5 text-blue-400" />} label="Customer">
        <p className="text-sm font-semibold text-white">{order.customer_name}</p>
        {order.customer_phone && (
          <a href={`tel:${order.customer_phone}`} className="text-xs text-blue-400 underline mt-0.5 block">
            {order.customer_phone}
          </a>
        )}
        {order.customer_email && (
          <p className="text-xs text-gray-500">{order.customer_email}</p>
        )}
      </InfoCard>

      {/* Delivery */}
      <InfoCard
        icon={order.delivery_method === "delivery"
          ? <Truck className="w-3.5 h-3.5 text-indigo-400" />
          : <Package className="w-3.5 h-3.5 text-gray-400" />}
        label={order.delivery_method === "delivery" ? "Delivery" : "Pickup"}
      >
        {order.customer_address && (
          <p className="text-sm text-white">{order.customer_address}</p>
        )}
        {order.delivery_notes && (
          <p className="text-xs text-gray-500 mt-0.5">{order.delivery_notes}</p>
        )}
        {!order.customer_address && !order.delivery_notes && (
          <p className="text-sm text-gray-500">No address provided</p>
        )}
      </InfoCard>

      {/* Payment status */}
      <InfoCard
        icon={<CreditCard className="w-3.5 h-3.5 text-green-400" />}
        label="Payment"
      >
        <div className="flex items-center gap-2">
          <p className="text-sm text-white capitalize">
            {PAYMENT_ICONS[order.payment_method] ?? <UiBanknote aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>} {(order.payment_method ?? "cod").replace(/_/g, " ")}
          </p>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
            order.payment_status === "paid"   ? "bg-green-500/15 text-green-400" :
            order.payment_status === "failed" ? "bg-rose-500/15 text-rose-400" :
            "bg-gray-500/15 text-gray-400"
          }`}>
            {order.payment_status ?? "pending"}
          </span>
        </div>
      </InfoCard>

      {/* Items */}
      <SectionTitle>Items · {items.length}</SectionTitle>
      <div className="bg-[#222] rounded-2xl overflow-hidden mb-4">
        <div className="divide-y divide-white/5">
          {items.length === 0 ? (
            <p className="px-4 py-3 text-sm text-gray-500">No item details saved</p>
          ) : items.map((item, i) => (
            <div key={i} className="flex justify-between px-4 py-3">
              <div className="min-w-0 mr-3">
                <p className="text-sm text-white font-medium leading-snug">
                  {item.product_name ?? item.name ?? "Item"}
                </p>
                {item.variant_name && (
                  <p className="text-xs text-gray-500 mt-0.5">{item.variant_name}</p>
                )}
                <p className="text-xs text-gray-500 mt-0.5">
                  {formatCurrency(item.unit_price ?? item.price ?? 0)} × {item.quantity}
                </p>
              </div>
              <span className="text-sm font-semibold text-white whitespace-nowrap self-start">
                {formatCurrency(item.total ?? (Number(item.unit_price ?? item.price ?? 0) * item.quantity))}
              </span>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="border-t border-white/5 px-4 py-3 space-y-1.5 bg-black/20">
          {Number(order.subtotal) > 0 && (
            <TotalRow label="Subtotal" value={formatCurrency(order.subtotal)} />
          )}
          {Number(order.tax_amount) > 0 && (
            <TotalRow label="Tax" value={formatCurrency(order.tax_amount)} />
          )}
          <TotalRow label="Total" value={formatCurrency(order.total)} bold />
        </div>
      </div>

      {/* Notes */}
      {order.notes && (
        <>
          <SectionTitle>Notes</SectionTitle>
          <p className="text-sm text-gray-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-3 mb-4">
            {order.notes}
          </p>
        </>
      )}

      {/* Actions */}
      {nextStep && !["delivered", "cancelled"].includes(order.status) && (
        <div className="flex gap-2 pt-2">
          {order.status !== "delivered" && order.status !== "cancelled" && (
            <button
              onClick={cancelOrder}
              disabled={cancelling}
              className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors disabled:opacity-40"
            >
              {cancelling ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
              Cancel
            </button>
          )}
          {nextStep && (
            <button
              onClick={advanceStatus}
              disabled={updating}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-white transition-colors disabled:opacity-40 ${nextStep.color}`}
            >
              {updating
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <nextStep.icon className="w-4 h-4" />}
              {nextStep.label}
            </button>
          )}
        </div>
      )}

      {order.status === "delivered" && (
        <div className="flex items-center justify-center gap-2 py-4 text-green-400">
          <CheckCircle className="w-5 h-5" />
          <span className="text-sm font-semibold">Delivered</span>
        </div>
      )}
    </Sheet>
  );
}

// ── Status Stepper ────────────────────────────────────────────

const SF_STEPS = ["pending", "confirmed", "preparing", "ready", "delivered"];

function StatusStepper({ status }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-2 mb-4 px-1">
        <XCircle className="w-4 h-4 text-rose-400" />
        <p className="text-xs font-semibold text-rose-400">Order cancelled</p>
      </div>
    );
  }
  const idx = SF_STEPS.indexOf(status);
  return (
    <div className="flex items-center gap-1 mb-4 px-1">
      {SF_STEPS.map((step, i) => (
        <div key={step} className="flex items-center gap-1 flex-1">
          <div className={`h-1.5 flex-1 rounded-full transition-all ${
            i <= idx ? "bg-violet-500" : "bg-white/10"
          }`} />
          {i === SF_STEPS.length - 1 && (
            <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
              i <= idx ? "bg-violet-500" : "bg-white/10"
            }`} />
          )}
        </div>
      ))}
    </div>
  );
}

// ── Shared sub-components ─────────────────────────────────────

function Sheet({ children, onClose }) {
  useEffect(() => {
    function onKey(e) { if (e.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={onClose} />
      <div className="fixed inset-x-0 bottom-0 z-50 bg-[#111] border-t border-white/10 rounded-t-3xl max-h-[90vh] flex flex-col">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>
        <div className="overflow-y-auto px-4 pb-8 pt-2">{children}</div>
      </div>
    </>
  );
}

function InfoCard({ icon, label, children }) {
  return (
    <div className="bg-[#222] rounded-2xl px-4 py-3 mb-3">
      <div className="flex items-center gap-1.5 mb-1.5">
        {icon}
        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">{label}</p>
      </div>
      {children}
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2 px-1">{children}</p>
  );
}

function TotalRow({ label, value, bold, green }) {
  return (
    <div className={`flex justify-between ${bold ? "font-bold text-white" : "text-xs text-gray-400"}`}>
      <span>{label}</span>
      <span className={green ? "text-green-400" : undefined}>{value}</span>
    </div>
  );
}

// ── Filter Pills ──────────────────────────────────────────────

function FilterPills({ options, value, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
      {options.map(opt => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={`flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full transition-all ${
            value === opt
              ? "bg-violet-600 text-white"
              : "bg-[#1a1a1a] text-gray-500 hover:text-gray-300"
          }`}
        >
          {opt === "all" ? "All" : statusLabel(opt)}
        </button>
      ))}
    </div>
  );
}

// ── Grouped List ──────────────────────────────────────────────

function GroupedList({ orders, isStorefront, onTap }) {
  // Group orders by date heading
  const groups = useMemo(() => {
    const map = new Map();
    for (const o of orders) {
      const ts  = o.completed_at ?? o.created_at;
      const key = dateGroup(ts);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(o);
    }
    return [...map.entries()];
  }, [orders]);

  if (orders.length === 0) {
    return (
      <div className="text-center py-16">
        <ShoppingBag className="w-10 h-10 text-gray-700 mx-auto mb-3" />
        <p className="text-gray-500 text-sm">No orders found</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {groups.map(([heading, items]) => (
        <div key={heading}>
          <p className="text-xs font-bold text-gray-600 uppercase tracking-widest mb-2 px-1">{heading}</p>
          <div className="space-y-2">
            {items.map(o => (
              <OrderCard key={o.id} order={o} isStorefront={isStorefront} onTap={onTap} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────

export default function MobileOrdersClient({
  posOrders,
  storefrontOrders,
  shop,
  todayRevenue,
  todayOrders,
  pendingOnline,
}) {
  const [tab, setTab]         = useState("pos");
  const [search, setSearch]   = useState("");
  const [status, setStatus]   = useState("all");
  const [selected, setSelected] = useState(null);

  // Local storefront orders state (for optimistic status updates)
  const [sfOrders, setSfOrders] = useState(storefrontOrders);

  const pendingCount = sfOrders.filter(o => o.status === "pending").length;

  // Reset filters on tab switch
  function switchTab(t) {
    setTab(t);
    setStatus("all");
    setSearch("");
    setSelected(null);
  }

  // Optimistic status update after sheet action
  const handleStatusUpdate = useCallback((id, newStatus) => {
    setSfOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
  }, []);

  const filtered = useMemo(() => {
    const source = tab === "pos" ? posOrders : sfOrders;
    return source.filter(o => {
      if (status !== "all" && o.status !== status) return false;
      if (search) {
        const q = search.toLowerCase();
        const name = tab === "pos" ? o.customers?.name : o.customer_name;
        if (!o.order_number?.toLowerCase().includes(q) &&
            !(name ?? "").toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [tab, posOrders, sfOrders, status, search]);

  const statuses = tab === "pos" ? POS_STATUSES : SF_STATUSES;

  return (
    <div className="px-4 pt-6 pb-4">
      {/* Header */}
      <h1 className="text-2xl font-bold text-white mb-4">Orders</h1>

      {/* Summary strip */}
      <SummaryStrip
        todayRevenue={todayRevenue}
        todayOrders={todayOrders}
        pendingOnline={pendingCount}
        tab={tab}
      />

      {/* Tab toggle */}
      <div className="flex bg-[#1a1a1a] rounded-2xl p-1 mb-3">
        <button
          onClick={() => switchTab("pos")}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${
            tab === "pos" ? "bg-violet-600 text-white shadow" : "text-gray-500 hover:text-gray-300"
          }`}
        >
          POS · {posOrders.length}
        </button>
        <button
          onClick={() => switchTab("storefront")}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all relative ${
            tab === "storefront" ? "bg-violet-600 text-white shadow" : "text-gray-500 hover:text-gray-300"
          }`}
        >
          Online · {sfOrders.length}
          {pendingCount > 0 && (
            <span className="absolute -top-1 right-2 min-w-[18px] h-[18px] rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center px-1">
              {pendingCount}
            </span>
          )}
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Order # or customer name…"
          className="w-full h-10 bg-[#1a1a1a] pl-9 pr-9 rounded-xl text-sm text-white placeholder-gray-600 border border-white/5 focus:outline-none focus:border-violet-500/50"
        />
        {search && (
          <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
            <X className="w-4 h-4 text-gray-600" />
          </button>
        )}
      </div>

      {/* Status filter pills */}
      <div className="mb-4">
        <FilterPills options={statuses} value={status} onChange={setStatus} />
      </div>

      {/* Result count */}
      {(search || status !== "all") && (
        <p className="text-xs text-gray-600 mb-3 px-1">
          {filtered.length} result{filtered.length !== 1 ? "s" : ""}
        </p>
      )}

      {/* Grouped order list */}
      <GroupedList
        orders={filtered}
        isStorefront={tab === "storefront"}
        onTap={setSelected}
      />

      {/* Detail sheet */}
      {selected && tab === "pos" && (
        <PosOrderSheet order={selected} shop={shop} onClose={() => setSelected(null)} />
      )}
      {selected && tab === "storefront" && (
        <StorefrontOrderSheet
          order={selected}
          onClose={() => setSelected(null)}
          onStatusUpdate={handleStatusUpdate}
        />
      )}
    </div>
  );
}
