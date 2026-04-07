import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useStorefrontCart = create(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem(product, variant = null) {
        const id = variant ? `v-${variant.id}` : `p-${product.id}`;
        const price = variant ? variant.selling_price : product.selling_price;

        set((state) => {
          const existing = state.items.find((i) => i.id === id);
          if (existing) {
            return { items: state.items.map((i) => i.id === id ? { ...i, quantity: i.quantity + 1 } : i) };
          }
          return {
            items: [...state.items, {
              id,
              productId: product.id,
              variantId: variant?.id ?? null,
              name: product.name,
              variantName: variant?.name ?? null,
              price,
              image: product.product_images?.find((i) => i.is_primary)?.url ?? product.product_images?.[0]?.url ?? null,
              slug: product.slug,
              quantity: 1,
            }],
            isOpen: true,
          };
        });
      },

      removeItem(id) {
        set((state) => ({ items: state.items.filter((i) => i.id !== id) }));
      },

      updateQuantity(id, quantity) {
        if (quantity <= 0) { get().removeItem(id); return; }
        set((state) => ({ items: state.items.map((i) => i.id === id ? { ...i, quantity } : i) }));
      },

      clearCart() { set({ items: [] }); },
      openCart() { set({ isOpen: true }); },
      closeCart() { set({ isOpen: false }); },

      getTotal() {
        return get().items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      },
      getCount() {
        return get().items.reduce((sum, i) => sum + i.quantity, 0);
      },
    }),
    { name: "ceylon-storefront-cart" }
  )
);
