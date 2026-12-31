import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useSessionStore = create(
  persist(
    (set, get) => ({
      session: null, // { id, openedAt, float, cashierName }

      openSession({ locationId, float, cashierName }) {
        set({
          session: {
            locationId,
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
    { skipHydration:true, name: "swift-pos-session" }
  )
);
