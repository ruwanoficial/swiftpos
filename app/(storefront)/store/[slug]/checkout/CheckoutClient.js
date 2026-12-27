"use client";
import { ShoppingCart as UiShoppingCart, Mail as UiMail, Banknote as UiBanknote, CreditCard as UiCreditCard, Package as UiPackage } from "lucide-react";


import { useState, useMemo } from "react";
import Link from "next/link";
import { useStorefrontCart } from "@/lib/store/storefront-cart-store";
import { formatCurrency } from "@/lib/utils/format";
import { Loader2, ShoppingBag, CheckCircle, Truck, Store, CreditCard, Wallet } from "lucide-react";

export default function CheckoutClient({ shop, slug }) {
  const { items, getTotal, clearCart } = useStorefrontCart();
  const [form, setForm] = useState({
    name: "", phone: "", email: "", address: "", city: "", notes: "",
    delivery: "delivery",
    paymentMethod: "cod",
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [orderNumber, setOrderNumber] = useState(null);
  const [error, setError] = useState(null);

  const subtotal = getTotal();
  const deliveryFee = form.delivery === "delivery" ? Number(shop.storefront_delivery_fee ?? 0) : 0;
  const total = subtotal + deliveryFee;
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const minOrder = Number(shop.storefront_min_order ?? 0);
  const belowMin = minOrder > 0 && subtotal < minOrder;

  function update(key, val) { setForm(f => ({ ...f, [key]: val })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (belowMin) {
      setError(`Minimum order is ${formatCurrency(minOrder)}`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/storefront/${shop.id}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopId: shop.id,
          items,
          customer: form,
          deliveryMethod: form.delivery,
          paymentMethod: form.paymentMethod,
          subtotal,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Failed to place order"); return; }

      const { order } = data;
      setOrderNumber(order.order_number);

      // PayHere flow: redirect to payment page
      if (form.paymentMethod === "payhere" && shop.payhere_enabled) {
        const phRes = await fetch("/api/payhere/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId:    order.id,
            orderNumber: order.order_number,
            amount:     total,
            currency:   shop.payhere_currency ?? "LKR",
            customerName:  form.name,
            customerEmail: form.email,
            customerPhone: form.phone,
          }),
        });
        const phData = await phRes.json();
        if (phData.checkoutData) {
          clearCart();
          // Build and auto-submit PayHere form
          const f = document.createElement("form");
          f.method = "POST";
          f.action = phData.payHereUrl;
          Object.entries(phData.checkoutData).forEach(([k, v]) => {
            const input = document.createElement("input");
            input.type = "hidden"; input.name = k; input.value = v;
            f.appendChild(input);
          });
          document.body.appendChild(f);
          f.submit();
          return;
        }
      }

      clearCart();
      setDone(true);

      // WhatsApp confirmation (if shop has WhatsApp and no PayHere)
      if (shop.whatsapp && form.paymentMethod !== "payhere") {
        const lines = items.map(i => `• ${i.name} x${i.quantity} — ${formatCurrency(i.price * i.quantity)}`).join("\n");
        const msg = encodeURIComponent(
          `Hi ${shop.name}! I'd like to confirm my order.\n\nOrder #${order.order_number}\n\n${lines}\n\nTotal: ${formatCurrency(total)}\n\nName: ${form.name}\nPhone: ${form.phone}` +
          (form.delivery === "delivery" ? `\nAddress: ${form.address}, ${form.city}` : "\nPickup") +
          (form.notes ? `\nNotes: ${form.notes}` : "")
        );
        window.open(`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}?text=${msg}`, "_blank");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  // ── Empty cart ──
  if (!items.length && !done) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center px-4" style={{ backgroundColor: "var(--sf-bg)" }}>
        <div className="w-24 h-24 rounded-3xl flex items-center justify-center text-5xl mb-6" style={{ backgroundColor: "var(--sf-primary-light)" }}>
          <UiShoppingCart aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>
        </div>
        <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--sf-text)" }}>Your cart is empty</h2>
        <p className="text-sm mb-8" style={{ color: "var(--sf-text-muted)" }}>Add some products before checking out.</p>
        <Link href={`/store/${slug}/products`}
          className="px-6 py-3 rounded-2xl font-semibold text-sm transition-all hover:opacity-90"
          style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}>
          Browse products
        </Link>
      </div>
    );
  }

  // ── Success state ──
  if (done) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center px-4" style={{ backgroundColor: "var(--sf-bg)" }}>
        <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6"
          style={{ backgroundColor: "var(--sf-primary-light)" }}>
          <CheckCircle className="w-12 h-12" style={{ color: "var(--sf-primary)" }} />
        </div>
        <h1 className="text-3xl font-bold mb-3" style={{ color: "var(--sf-text)" }}>Order placed!</h1>
        <div className="px-5 py-2.5 rounded-xl mb-4 inline-block" style={{ backgroundColor: "var(--sf-primary-light)" }}>
          <p className="text-base font-bold" style={{ color: "var(--sf-primary)" }}>#{orderNumber}</p>
        </div>
        {form.email && (
          <p className="text-sm mb-2 max-w-sm" style={{ color: "var(--sf-text-muted)" }}>
            A confirmation email has been sent to <strong>{form.email}</strong>.
          </p>
        )}
        <p className="text-sm mb-8 max-w-sm" style={{ color: "var(--sf-text-muted)" }}>
          {shop.whatsapp
            ? "We've opened WhatsApp so you can confirm your order directly."
            : "Thank you! We'll contact you shortly to confirm."}
        </p>
        <Link href={`/store/${slug}`}
          className="px-6 py-3 rounded-2xl font-semibold text-sm transition-all hover:opacity-90"
          style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}>
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "var(--sf-bg)", minHeight: "60vh" }}>
      {/* Page header */}
      <div className="py-8 px-4 sm:px-6" style={{ borderBottom: "1px solid var(--sf-border)", backgroundColor: "var(--sf-bg-soft)" }}>
        <div className="max-w-5xl mx-auto">
          <nav className="flex items-center gap-2 text-xs mb-3" style={{ color: "var(--sf-text-muted)" }}>
            <Link href={`/store/${slug}`} className="hover:opacity-70 transition-opacity">Home</Link>
            <span>/</span>
            <span style={{ color: "var(--sf-text)" }}>Checkout</span>
          </nav>
          <h1 className="text-3xl font-bold" style={{ color: "var(--sf-text)" }}>Checkout</h1>
          <p className="text-sm mt-1" style={{ color: "var(--sf-text-muted)" }}>
            {itemCount} item{itemCount !== 1 ? "s" : ""} · {formatCurrency(total)}
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

          {/* ── Form ── */}
          <form onSubmit={handleSubmit} className="lg:col-span-3 flex flex-col gap-5">

            {/* Contact */}
            <FormSection title="Contact information" icon={<ShoppingBag className="w-4 h-4" />}>
              <InputField label="Full name" required value={form.name} onChange={v => update("name", v)} placeholder="Saman Perera" />
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Phone" required type="tel" value={form.phone} onChange={v => update("phone", v)} placeholder="+94 77 123 4567" />
                <InputField label="Email" type="email" value={form.email} onChange={v => update("email", v)} placeholder="saman@example.com" />
              </div>
              {form.email && (
                <p className="text-xs" style={{ color: "var(--sf-text-muted)" }}>
                  <UiMail aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Order confirmation will be sent to this email.
                </p>
              )}
            </FormSection>

            {/* Delivery */}
            <FormSection title="Fulfillment" icon={<Truck className="w-4 h-4" />}>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "delivery", label: "Home Delivery", icon: <Truck className="w-6 h-6" />, sub: deliveryFee > 0 ? `+${formatCurrency(deliveryFee)}` : "Free" },
                  { value: "pickup",   label: "Store Pickup",  icon: <Store className="w-6 h-6" />,  sub: "Free" },
                ].map(opt => (
                  <button key={opt.value} type="button" onClick={() => update("delivery", opt.value)}
                    className="flex flex-col items-center gap-1.5 py-4 rounded-2xl text-sm font-semibold transition-all"
                    style={{
                      backgroundColor: form.delivery === opt.value ? "var(--sf-primary)" : "var(--sf-bg-soft)",
                      color:           form.delivery === opt.value ? "var(--sf-text-on-primary)" : "var(--sf-text)",
                      border:          `2px solid ${form.delivery === opt.value ? "var(--sf-primary)" : "var(--sf-border)"}`,
                    }}>
                    <span style={{ color: form.delivery === opt.value ? "var(--sf-text-on-primary)" : "var(--sf-primary)" }}>{opt.icon}</span>
                    {opt.label}
                    <span style={{ fontSize: "11px", opacity: 0.75 }}>{opt.sub}</span>
                  </button>
                ))}
              </div>

              {form.delivery === "delivery" && (
                <>
                  <InputField label="Delivery address" required value={form.address} onChange={v => update("address", v)} placeholder="123 Main Street" />
                  <InputField label="City" required value={form.city} onChange={v => update("city", v)} placeholder="Colombo" />
                </>
              )}

              <div>
                <label className="text-sm font-semibold block mb-1.5" style={{ color: "var(--sf-text)" }}>
                  Order notes <span className="font-normal" style={{ color: "var(--sf-text-muted)" }}>(optional)</span>
                </label>
                <textarea value={form.notes} onChange={e => update("notes", e.target.value)}
                  rows={2} placeholder="Any special instructions…"
                  className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 resize-none transition-shadow"
                  style={{ backgroundColor: "var(--sf-bg-soft)", border: "1.5px solid var(--sf-border)", color: "var(--sf-text)" }} />
              </div>
            </FormSection>

            {/* Payment method */}
            <FormSection title="Payment" icon={<CreditCard className="w-4 h-4" />}>
              <div className="flex flex-col gap-2">
                <PaymentOption
                  value="cod"
                  selected={form.paymentMethod}
                  onSelect={v => update("paymentMethod", v)}
                  icon={<UiBanknote aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>}
                  label="Cash on Delivery"
                  description="Pay when your order arrives"
                />
                {shop.payhere_enabled && (
                  <PaymentOption
                    value="payhere"
                    selected={form.paymentMethod}
                    onSelect={v => update("paymentMethod", v)}
                    icon={<UiCreditCard aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>}
                    label="Pay Online"
                    description="Visa, Mastercard, Amex via PayHere"
                    badge="Secure"
                  />
                )}
              </div>
            </FormSection>

            {/* Error */}
            {error && (
              <div className="px-4 py-3 rounded-xl text-sm font-medium"
                style={{ backgroundColor: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}>
                {error}
              </div>
            )}

            {/* Min order warning */}
            {belowMin && (
              <div className="px-4 py-3 rounded-xl text-sm"
                style={{ backgroundColor: "var(--sf-primary-light)", color: "var(--sf-primary)" }}>
                Minimum order is {formatCurrency(minOrder)}. Add {formatCurrency(minOrder - subtotal)} more.
              </div>
            )}

            <button type="submit" disabled={submitting || belowMin}
              className="w-full py-4 rounded-2xl font-bold text-base transition-all hover:opacity-90 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}>
              {submitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Placing order…</>
              ) : form.paymentMethod === "payhere" ? (
                <><CreditCard className="w-4 h-4" /> Pay {formatCurrency(total)} →</>
              ) : shop.whatsapp ? (
                "Place order → Confirm on WhatsApp"
              ) : (
                `Place order · ${formatCurrency(total)}`
              )}
            </button>
          </form>

          {/* ── Order summary ── */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 rounded-3xl overflow-hidden"
              style={{ border: "1px solid var(--sf-border)", backgroundColor: "var(--sf-bg-card)" }}>
              <div className="px-6 py-4" style={{ borderBottom: "1px solid var(--sf-border)", backgroundColor: "var(--sf-primary-light)" }}>
                <h2 className="font-bold text-sm" style={{ color: "var(--sf-primary)" }}>
                  Order summary · {itemCount} item{itemCount !== 1 ? "s" : ""}
                </h2>
              </div>

              <div className="px-6 py-4">
                <div className="flex flex-col gap-3 mb-5">
                  {items.map(item => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0"
                        style={{ backgroundColor: "var(--sf-bg-soft)", border: "1px solid var(--sf-border)" }}>
                        {item.image
                          ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center text-lg"><UiPackage aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: "var(--sf-text)" }}>{item.name}</p>
                        {item.variantName && <p className="text-xs" style={{ color: "var(--sf-text-muted)" }}>{item.variantName}</p>}
                        <p className="text-xs mt-0.5" style={{ color: "var(--sf-text-muted)" }}>Qty {item.quantity}</p>
                      </div>
                      <span className="text-sm font-bold shrink-0" style={{ color: "var(--sf-text)" }}>
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 space-y-2" style={{ borderTop: "1px solid var(--sf-border)" }}>
                  <div className="flex justify-between text-sm" style={{ color: "var(--sf-text-muted)" }}>
                    <span>Subtotal</span><span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm" style={{ color: "var(--sf-text-muted)" }}>
                    <span>Delivery</span>
                    <span>
                      {form.delivery === "pickup"
                        ? "Free (Pickup)"
                        : deliveryFee > 0 ? formatCurrency(deliveryFee) : "Free"}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2"
                    style={{ borderTop: "1px solid var(--sf-border)", color: "var(--sf-text)" }}>
                    <span>Total</span>
                    <span style={{ color: "var(--sf-primary)" }}>{formatCurrency(total)}</span>
                  </div>
                </div>

                {shop.whatsapp && form.paymentMethod !== "payhere" && (
                  <div className="mt-4 flex items-center gap-2 text-xs p-3 rounded-xl"
                    style={{ backgroundColor: "var(--sf-primary-light)", color: "var(--sf-primary)" }}>
                    <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    Order will be confirmed via WhatsApp
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FormSection({ title, icon, children }) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--sf-border)", backgroundColor: "var(--sf-bg-card)" }}>
      <div className="flex items-center gap-2.5 px-6 py-4" style={{ borderBottom: "1px solid var(--sf-border)", backgroundColor: "var(--sf-bg-soft)" }}>
        <span style={{ color: "var(--sf-primary)" }}>{icon}</span>
        <h2 className="font-bold text-sm" style={{ color: "var(--sf-text)" }}>{title}</h2>
      </div>
      <div className="px-6 py-5 flex flex-col gap-4">{children}</div>
    </div>
  );
}

function InputField({ label, required, type = "text", value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-sm font-semibold block mb-1.5" style={{ color: "var(--sf-text)" }}>
        {label} {required && <span style={{ color: "#ef4444" }}>*</span>}
      </label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} required={required}
        className="w-full h-11 px-4 rounded-xl text-sm focus:outline-none focus:ring-2 transition-shadow"
        style={{ backgroundColor: "var(--sf-bg-soft)", border: "1.5px solid var(--sf-border)", color: "var(--sf-text)" }} />
    </div>
  );
}

function PaymentOption({ value, selected, onSelect, icon, label, description, badge }) {
  const isSelected = selected === value;
  return (
    <button type="button" onClick={() => onSelect(value)}
      className="flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-left transition-all"
      style={{
        backgroundColor: isSelected ? "var(--sf-primary-light)" : "var(--sf-bg-soft)",
        border: `2px solid ${isSelected ? "var(--sf-primary)" : "var(--sf-border)"}`,
      }}>
      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all`}
        style={{ borderColor: isSelected ? "var(--sf-primary)" : "var(--sf-border)" }}>
        {isSelected && <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--sf-primary)" }} />}
      </div>
      <span className="text-xl">{icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold" style={{ color: "var(--sf-text)" }}>{label}</span>
          {badge && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
              style={{ backgroundColor: "var(--sf-primary-light)", color: "var(--sf-primary)" }}>
              {badge}
            </span>
          )}
        </div>
        <p className="text-xs mt-0.5" style={{ color: "var(--sf-text-muted)" }}>{description}</p>
      </div>
    </button>
  );
}
