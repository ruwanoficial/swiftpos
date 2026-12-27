
import { Banknote as UiBanknote, CreditCard as UiCreditCard, Landmark as UiLandmark, Smartphone as UiSmartphone, Mail as UiMail } from "lucide-react";
import {receiptShop,calendar} from "@/lib/utils/sales.mjs";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils/format";
import { format } from "date-fns";
import Link from "next/link";
import { notFound } from "next/navigation";
import OrderActions from "./OrderActions";

export const metadata = { title: "Order Details" };

export default async function OrderDetailsPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const shop=await receiptShop(supabase,profile.shop_id);

  const { data: order } = await supabase
    .from("orders")
    .select("*, customers(*), users(full_name)")
    .eq("id", id).eq("shop_id", profile.shop_id).single();

  if (!order) return notFound();
  order.completed_at??=order.created_at;

  const { data: items }    = await supabase.from("order_items").select("*").eq("order_id", id).order("created_at");
  const { data: payments } = await supabase.from("payments").select("*").eq("order_id", id);

  return (
    <div className="p-6 max-w-4xl mx-auto flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/orders" className="p-2 border border-gray-200 dark:border-white/10 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 text-gray-500 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">{order.order_number}</h1>
              <span className={`px-2.5 py-0.5 text-xs rounded-full font-semibold ${
                order.status === "completed" ? "bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400"
                : order.status === "refunded" ? "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400"
                : "bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400"
              }`}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
              {format(new Date(calendar(shop.timezone).local(order.completed_at)), "MMMM d, yyyy 'at' h:mm a")}
              {order.users?.full_name && <> · {order.users.full_name}</>}
            </p>
          </div>
        </div>

        {/* Action buttons — client component for print + WA */}
        {items && payments ? <OrderActions order={order} items={items} payments={payments} shop={shop} /> : <p role="alert">Could not load receipt details. Refresh before printing.</p>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: items + payments */}
        <div className="lg:col-span-2 flex flex-col gap-5">

          {/* Order items */}
          <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/3">
              <h2 className="font-semibold text-gray-900 dark:text-white">Items</h2>
            </div>
            <div className="divide-y divide-gray-50 dark:divide-white/5">
              {items?.map((item) => (
                <div key={item.id} className="flex justify-between px-5 py-4">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{item.product_name}</p>
                    {item.variant_name && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{item.variant_name}</p>}
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {formatCurrency(item.unit_price)} × {item.quantity}
                      {item.discount_amount > 0 && <span className="ml-2 text-green-600 dark:text-green-400">−{formatCurrency(item.discount_amount)}</span>}
                    </p>
                  </div>
                  <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(item.total)}</span>
                </div>
              ))}
            </div>
            {/* Totals */}
            <div className="bg-gray-50 dark:bg-white/3 px-5 py-4 border-t border-gray-100 dark:border-white/10 space-y-2">
              <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
                <span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span>
              </div>
              {Number(order.discount_amount) > 0 && (
                <div className="flex justify-between text-sm text-green-600 dark:text-green-400">
                  <span>Discount</span><span>−{formatCurrency(order.discount_amount)}</span>
                </div>
              )}
              {Number(order.tax_amount) > 0 && (
                <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
                  <span>Tax</span><span>{formatCurrency(order.tax_amount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-gray-900 dark:text-white text-lg pt-2 mt-1 border-t border-gray-200 dark:border-white/10">
                <span>Total</span><span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Payments */}
          <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/3">
              <h2 className="font-semibold text-gray-900 dark:text-white">Payment</h2>
            </div>
            <div className="px-5 py-4 space-y-3">
              {payments?.map((p) => (
                <div key={p.id} className="flex justify-between text-sm items-center">
                  <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-medium capitalize">
                    {p.method === "cash" ? <UiBanknote aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> : p.method === "card" ? <UiCreditCard aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> : p.method === "bank_transfer" ? <UiLandmark aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> : <UiSmartphone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>}
                    {p.method.replace("_", " ")}
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(p.amount)}</span>
                </div>
              ))}
              {Number(order.change_amount) > 0 && (
                <div className="flex justify-between text-sm items-center text-gray-400 pt-2 border-t border-gray-100 dark:border-white/10">
                  <span>Change given</span><span>{formatCurrency(order.change_amount)}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: customer + notes */}
        <div className="flex flex-col gap-5">
          <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/3">
              <h2 className="font-semibold text-gray-900 dark:text-white">Customer</h2>
            </div>
            <div className="p-5">
              {order.customers ? (
                <div className="space-y-2">
                  <Link href={`/customers/${order.customers.id}`}
                    className="font-semibold text-violet-600 dark:text-violet-400 hover:opacity-70 text-sm">
                    {order.customers.name}
                  </Link>
                  {order.customers.email && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                      <span><UiMail aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span> {order.customers.email}
                    </p>
                  )}
                  {order.customers.phone && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                      <span><UiSmartphone aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></span> {order.customers.phone}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-400 dark:text-gray-500">Walk-in customer</p>
              )}
            </div>
          </div>

          {(order.notes || order.internal_notes) && (
            <div className="bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/3">
                <h2 className="font-semibold text-gray-900 dark:text-white">Notes</h2>
              </div>
              <div className="p-5 space-y-3 text-sm">
                {order.notes && <p className="text-gray-600 dark:text-gray-400">{order.notes}</p>}
                {order.internal_notes && (
                  <p className="bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 rounded-xl p-3">
                    {order.internal_notes}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
