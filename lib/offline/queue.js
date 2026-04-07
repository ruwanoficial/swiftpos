const KEY = "swift-pos-offline-queue";

async function idb() {
  if (typeof window === "undefined") return { get: () => null, set: () => {} };
  const { get, set } = await import("idb-keyval");
  return { get, set };
}

export async function enqueueCheckout(payload) {
  const { get, set } = await idb();
  const existing = (await get(KEY)) ?? [];
  await set(KEY, [...existing, { ...payload, _queuedAt: new Date().toISOString(), _id: Date.now() }]);
}

export async function getQueue() {
  const { get } = await idb();
  return (await get(KEY)) ?? [];
}

export async function clearQueue() {
  const { set } = await idb();
  await set(KEY, []);
}

export async function flushQueue(onSuccess, onError) {
  const queue = await getQueue();
  if (!queue.length) return 0;

  let succeeded = 0;
  const remaining = [];

  for (const payload of queue) {
    try {
      const { _queuedAt, _id, ...body } = payload;
      const res = await fetch("/api/pos/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const data = await res.json();
        onSuccess?.(data.order, payload);
        succeeded++;
      } else {
        remaining.push(payload);
        onError?.(payload, await res.json());
      }
    } catch {
      remaining.push(payload);
    }
  }

  const { set } = await idb();
  await set(KEY, remaining);
  return succeeded;
}
