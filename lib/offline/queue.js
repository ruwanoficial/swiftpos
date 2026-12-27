import { get, update } from "idb-keyval";
const KEY = "swift-pos-offline-queue";

export async function enqueueCheckout(payload) {
  const entry = {
    ...payload,
    _queuedAt: new Date().toISOString(),
    checkoutKey: payload.checkoutKey ?? crypto.randomUUID(),
  };
  await update(KEY, (queue = []) =>
    queue.some((row) => row.checkoutKey === entry.checkoutKey)
      ? queue
      : [...queue, entry],
  );
}

export async function getQueue(shopId) {
  return ((await get(KEY)) ?? []).filter((row) => row.shopId === shopId);
}

export async function flushQueue(shopId, onSuccess) {
  if (!shopId) return;
  // Persist a retry key for older queued sales before any network requests.
  await update(KEY, (queue = []) =>
    queue.map((row) =>
      row.shopId === shopId && !row.checkoutKey
        ? { ...row, checkoutKey: crypto.randomUUID() }
        : row,
    ),
  );
  for (const payload of await getQueue(shopId)) {
    const { _queuedAt, _id, ...body } = payload;
    try {
      const res = await fetch("/api/pos/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, queuedAt: _queuedAt }),
      });
      if (!res.ok) continue;
      const { order } = await res.json();
      if (!order?.id || !order.order_number) continue;
      await update(KEY, (queue = []) =>
        queue.filter(
          (row) =>
            row.shopId !== shopId || row.checkoutKey !== payload.checkoutKey,
        ),
      );
      onSuccess?.(order, payload);
    } catch {
      /* A pending sale stays in IndexedDB for the next retry. */
    }
  }
}
