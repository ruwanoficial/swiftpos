import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const memory = new Map();
globalThis.localStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (k, v) => memory.set(k, v),
  removeItem: (k) => memory.delete(k),
};
globalThis.window = { localStorage: globalThis.localStorage };
function load(path, scope, names) {
  const source = readFileSync(path, "utf8")
    .replace(/import [^;]+;/g, "")
    .replaceAll("export ", "");
  return Function(
    ...Object.keys(scope),
    source + ";return {" + names + "}",
  )(...Object.values(scope));
}
const { useCartStore } = load(
  "lib/store/cart-store.js",
  { create, persist },
  "useCartStore",
);
const { useSessionStore } = load(
  "lib/store/session-store.js",
  { create, persist },
  "useSessionStore",
);
const { activateRegister } = load(
  "lib/store/register.js",
  { useCartStore, useSessionStore },
  "activateRegister",
);
const cart = useCartStore.getState,
  session = useSessionStore.getState;
activateRegister("shop:one:a", "a", "Alex");
session().openSession({ locationId: "a", cashierName: "Alex", float: 100 });
cart().addItem({ id: "held", selling_price: 1 });
cart().holdOrder("sale");
cart().addItem({ id: "active", selling_price: 2 });
cart().recallOrder(cart().heldOrders[0].id);
assert.equal(cart().items[0].id, "active");
for (const key of ["shop:one:b", "shop:two:a", "other:one:a"]) {
  activateRegister(key, key.split(":")[2], "Alex");
  assert.equal(session().session, null);
  assert.equal(cart().heldOrders.length, 0);
  assert.equal(cart().items.length, 0);
}
activateRegister("shop:one:a", "a", "Alex");
assert.equal(cart().heldOrders.length, 1);
assert.equal(cart().items[0].id, "active");
assert.equal(session().session.float, 100);
cart().clearCart();
cart().recallOrder(cart().heldOrders[0].id);
assert.equal(cart().items[0].id, "held");

let queue = [],
  sent = [],
  success = false;
const offline = load(
  "lib/offline/queue.js",
  {
    get: async () => queue,
    update: async (_, fn) => {
      queue = fn(queue);
    },
    fetch: async (_, opts) => {
      sent.push(JSON.parse(opts.body));
      return {
        ok: success,
        json: async () => ({ order: { id: "ok", order_number: "1" } }),
      };
    },
  },
  "enqueueCheckout,getQueue,flushQueue",
);
const scope = { shopId: "shop", cashierId: "one", locationId: "a" };
for (const change of [
  {},
  { locationId: "b" },
  { cashierId: "two" },
  { shopId: "other" },
])
  await offline.enqueueCheckout({ ...scope, ...change });
await offline.flushQueue(scope);
assert.equal(sent.length, 1);
assert.equal(queue.length, 4);
success = true;
await offline.flushQueue(scope);
assert.equal(sent.length, 2);
assert.equal(sent[0].checkoutKey, sent[1].checkoutKey);
assert.equal(queue.length, 3);
assert.equal((await offline.getQueue(scope)).length, 0);
console.log(
  "Register isolation, held cart protection and offline retry checks passed",
);
