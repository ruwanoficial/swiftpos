"use client";

import { useEffect, useState, useCallback } from "react";
import { enqueueCheckout, flushQueue, getQueue } from "./queue";

export function useOfflineSync({ onSynced } = {}) {
  const [isOnline, setIsOnline] = useState(true);
  const [queueCount, setQueueCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  // Refresh queue count
  const refreshCount = useCallback(async () => {
    const q = await getQueue();
    setQueueCount(q.length);
  }, []);

  useEffect(() => {
    // Set initial state
    setIsOnline(navigator.onLine);
    refreshCount();

    function handleOnline() {
      setIsOnline(true);
      // Flush queue on reconnect
      setSyncing(true);
      flushQueue(
        (order, payload) => { onSynced?.(order, payload); },
        null
      ).then(count => {
        setSyncing(false);
        refreshCount();
      });
    }

    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [onSynced, refreshCount]);

  // Queue a checkout when offline
  const queueCheckout = useCallback(async (payload) => {
    await enqueueCheckout(payload);
    await refreshCount();
  }, [refreshCount]);

  return { isOnline, queueCount, syncing, queueCheckout, refreshCount };
}
