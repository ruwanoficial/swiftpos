import { useSessionStore } from "./session-store";
import { useCartStore } from "./cart-store";

// Keep unsaved carts in this tab only. Session and held sales survive reloads.
const drafts = new Map();
let currentKey;

function read(name) {
  try {
    return JSON.parse(localStorage.getItem(name))?.state;
  } catch {
    return undefined;
  }
}

export function activateRegister(key, locationId, cashierName) {
  if (currentKey === key) return;
  if (currentKey) {
    const { items, customer, discount, selectedItemId } =
      useCartStore.getState();
    drafts.set(currentKey, { items, customer, discount, selectedItemId });
  }

  const sessionKey = "swift-pos-session:" + key;
  const cartKey = "swift-pos-cart:" + key;
  const previous = read("swift-pos-session")?.session;
  // Older records have no user ID. Never attach an unidentified session
  // or its held sales to an unrelated register.
  const legacyMatch = Boolean(
    locationId &&
    previous?.locationId === locationId &&
    previous.cashierName === cashierName &&
    !read(sessionKey) &&
    !read(cartKey),
  );
  const session = legacyMatch ? previous : read(sessionKey)?.session;
  const held = read(legacyMatch ? "swift-pos-cart" : cartKey)?.heldOrders;

  useSessionStore.persist?.setOptions({ name: sessionKey });
  useCartStore.persist?.setOptions({ name: cartKey });
  useSessionStore.setState({
    session: session?.locationId === locationId ? (session ?? null) : null,
  });
  useCartStore.setState({
    locationId,
    heldOrders: Array.isArray(held) ? held : [],
    items: [],
    customer: null,
    discount: null,
    selectedItemId: null,
    ...drafts.get(key),
  });
  currentKey = key;
  if (
    legacyMatch &&
    read(sessionKey)?.session?.id === previous.id &&
    read(cartKey)
  ) {
    localStorage.removeItem("swift-pos-session");
    localStorage.removeItem("swift-pos-cart");
  }
}
