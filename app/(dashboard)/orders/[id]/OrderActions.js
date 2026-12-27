"use client";

import {buildReceiptHtml} from "@/lib/utils/receipt.mjs";
import { printWhenReady } from "@/lib/utils/print-logo.mjs";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils/format";
import { format } from "date-fns";
import { Printer, MessageCircle, RotateCcw } from "lucide-react";
import RefundModal from "@/components/pos/RefundModal";

export default function OrderActions({ order, items, payments, shop }) {
  const router = useRouter();
  const [showRefund, setShowRefund] = useState(false);
  const [refundDone, setRefundDone] = useState(null);
  function buildReceiptText() {
    const lines = [];
    lines.push(`🧾 *${shop?.name ?? "Receipt"}*`);
    if (shop?.address_line1) lines.push(shop.address_line1 + (shop.city ? `, ${shop.city}` : ""));
    lines.push(`Order: *${order.order_number}*`);
    lines.push(`Date: ${format(new Date(order.completed_at), "MMM d, yyyy HH:mm")}`);
    lines.push("─────────────────");
    for (const item of items ?? []) {
      lines.push(`${item.product_name}${item.variant_name ? ` (${item.variant_name})` : ""}`);
      lines.push(`  ${formatCurrency(item.unit_price)} × ${item.quantity} = ${formatCurrency(item.total)}`);
    }
    lines.push("─────────────────");
    if (Number(order.discount_amount) > 0) lines.push(`Discount: -${formatCurrency(order.discount_amount)}`);
    if (Number(order.tax_amount) > 0) lines.push(`Tax: ${formatCurrency(order.tax_amount)}`);
    lines.push(`*TOTAL: ${formatCurrency(order.total)}*`);
    const payMethod = payments?.[0]?.method?.replace("_", " ") ?? "";
    if (payMethod) lines.push(`Payment: ${payMethod}`);
    if (Number(order.change_amount) > 0) lines.push(`Change: ${formatCurrency(order.change_amount)}`);
    if (order.customers?.name) lines.push(`Customer: ${order.customers.name}`);
    if (shop?.receipt_footer) { lines.push("─────────────────"); lines.push(shop.receipt_footer); }
    return lines.join("\n");
  }

  function handleWhatsApp() {
    const phone = order.customers?.phone?.replace(/[^0-9]/g, "") ?? "";
    const text = encodeURIComponent(buildReceiptText());
    const url = phone
      ? `https://wa.me/${phone.startsWith("0") ? "94" + phone.slice(1) : phone}?text=${text}`
      : `https://wa.me/?text=${text}`;
    window.open(url, "_blank");
  }

  function handlePrint() {
    const receiptHtml = buildReceiptHtml(order, items, payments, shop);
    const win = window.open("", "_blank", "width=340,height=700");
    if (!win) { alert("Allow pop-ups to print this document."); return; }
    win.document.write(receiptHtml);
    win.document.close();
    win.focus();
    printWhenReady(win);
  }

  const canRefund = ["completed","partially_refunded"].includes(order.status);

  return (
    <>
      <div className="flex items-center gap-2 flex-wrap">
        {canRefund && (
          <button onClick={() => setShowRefund(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors">
            <RotateCcw className="w-4 h-4" />
            Refund
          </button>
        )}
        <button onClick={handleWhatsApp}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#25D366] hover:bg-[#20BD5C] text-white rounded-xl transition-colors">
          <MessageCircle className="w-4 h-4" />
          Send via WhatsApp
        </button>
        <button onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-50 dark:hover:bg-white/10 transition-colors">
          <Printer className="w-4 h-4" />
          Print
        </button>
      </div>

      {refundDone && (
        <div className="mt-3 flex items-center gap-2 bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 rounded-xl px-4 py-2.5 text-sm text-green-700 dark:text-green-400 font-medium">
          ✓ Refund of {formatCurrency(refundDone.refundTotal)} processed successfully. Status: {refundDone.status.replace("_", " ")}.
        </div>
      )}

      {showRefund && (
        <RefundModal
          order={order}
          items={items}
          onClose={() => setShowRefund(false)}
          onRefunded={(data) => {
            setShowRefund(false);
            setRefundDone(data);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
