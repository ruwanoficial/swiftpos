"use client";
import { useCallback, useState, useEffect, useRef } from "react";
import { enqueueCheckout, flushQueue, getQueue } from "./queue";

export function useOfflineSync({ shopId, onSynced }) {
  const [isOnline, setOnline] = useState(true),
    [queueCount, setCount] = useState(0),
    [syncing, setSyncing] = useState(false);
  const callback = useRef(onSynced),
    active = useRef(false);
  useEffect(() => {
    callback.current = onSynced;
  }, [onSynced]);
  const refreshCount = useCallback(
    async () => setCount((await getQueue(shopId)).length),
    [shopId],
  );
  const sync = useCallback(async () => {
    setOnline(navigator.onLine);
    if (active.current) return;
    active.current = true;
    try {
      const queue = await getQueue(shopId);
      setCount(queue.length);
      if (!navigator.onLine || !queue.length) return;
      setSyncing(true);
      await flushQueue(shopId, (...args) => callback.current?.(...args));
      await refreshCount();
    } catch (error) {
      console.error("Offline sync failed", error.message);
    } finally {
      active.current = false;
      setSyncing(false);
    }
  }, [shopId, refreshCount]);
  useEffect(() => {
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, [sync]);
  const queueCheckout = useCallback(
    async (payload) => {
      await enqueueCheckout(payload);
      await refreshCount();
    },
    [refreshCount],
  );
  return { isOnline, queueCount, syncing, queueCheckout, refreshCount, sync };
}
