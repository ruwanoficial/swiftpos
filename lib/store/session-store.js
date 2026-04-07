import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useSessionStore = create(
  persist(
    (set, get) => ({
      session: null, // { id, openedAt, float, cashierName }

      openSession({ float, cashierName }) {
        set({
          session: {
            id: `session-${Date.now()}`,
            openedAt: new Date().toISOString(),
            float: parseFloat(float) || 0,
            cashierName,
          },
        });
      },

      closeSession() {
        set({ session: null });
      },

      isOpen() {
        return !!get().session;
      },
    }),
    { name: "swift-pos-session" }
  )
);
