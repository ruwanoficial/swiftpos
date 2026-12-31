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

// Legacy entries may lack a cashier or branch. Keep their existing retry path.
function matches(row, scope) {
  return (
    row.shopId === scope.shopId &&
    (!row.cashierId || row.cashierId === scope.cashierId) &&
    (!row.locationId || row.locationId === scope.locationId)
  );
}
export async function getQueue(scope) {
  return ((await get(KEY)) ?? []).filter((row) => matches(row, scope));
}

export async function flushQueue(scope, onSuccess) {
  if (!scope?.shopId || !scope.cashierId) return;
  // Persist a retry key for older queued sales before any network requests.
  await update(KEY, (queue = []) =>
    queue.map((row) =>
      matches(row, scope) && !row.checkoutKey
        ? { ...row, checkoutKey: crypto.randomUUID() }
        : row,
    ),
  );
  for (const payload of await getQueue(scope)) {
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
            !matches(row, scope) || row.checkoutKey !== payload.checkoutKey,
        ),
      );
      onSuccess?.(order, payload);
    } catch {
      /* A pending sale stays in IndexedDB for the next retry. */
    }
  }
}
