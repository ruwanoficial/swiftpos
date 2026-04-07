import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      discount: null, // { type: 'percentage'|'fixed', value: number }
      heldOrders: [],
      customer: null,

      addItem(product, variant = null) {
        const id = variant ? variant.id : product.id;
        const price = variant ? variant.selling_price : product.selling_price;
        const name = product.name;
        const variantName = variant?.name ?? null;

        set((state) => {
          const existing = state.items.find((i) => i.id === id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === id ? { ...i, quantity: i.quantity + 1 } : i
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                id,
                productId: product.id,
                variantId: variant?.id ?? null,
                name,
                variantName,
                price,
                costPrice: variant?.cost_price ?? product.cost_price ?? 0,
                sku: variant?.sku ?? product.sku ?? null,
                quantity: 1,
              },
            ],
          };
        });
      },

      removeItem(id) {
        set((state) => ({ items: state.items.filter((i) => i.id !== id) }));
      },

      updateQuantity(id, quantity) {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        set((state) => ({
          items: state.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
        }));
      },

      setDiscount(discount) {
        set({ discount });
      },

      clearDiscount() {
        set({ discount: null });
      },

      setCustomer(customer) {
        set({ customer });
      },

      clearCustomer() {
        set({ customer: null });
      },

      clearCart() {
        set({ items: [], discount: null, customer: null });
      },

      holdOrder(label) {
        const { items, discount, customer, heldOrders } = get();
        if (!items.length) return;
        set({
          heldOrders: [
            ...heldOrders,
            { id: Date.now(), label, items, discount, customer, createdAt: new Date().toISOString() },
          ],
          items: [],
          discount: null,
          customer: null,
        });
      },

      recallOrder(id) {
        const { heldOrders } = get();
        const order = heldOrders.find((o) => o.id === id);
        if (!order) return;
        set({
          items: order.items,
          discount: order.discount,
          customer: order.customer,
          heldOrders: heldOrders.filter((o) => o.id !== id),
        });
      },

      deleteHeldOrder(id) {
        set((state) => ({ heldOrders: state.heldOrders.filter((o) => o.id !== id) }));
      },

      // Computed totals
      getSubtotal() {
        return get().items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      },

      getDiscountAmount() {
        const { discount } = get();
        if (!discount) return 0;
        const subtotal = get().getSubtotal();
        if (discount.type === "percentage") return subtotal * (discount.value / 100);
        return Math.min(discount.value, subtotal);
      },

      getTotal() {
        return Math.max(0, get().getSubtotal() - get().getDiscountAmount());
      },
    }),
    { name: "swift-pos-cart", partialize: (s) => ({ heldOrders: s.heldOrders }) }
  )
);
