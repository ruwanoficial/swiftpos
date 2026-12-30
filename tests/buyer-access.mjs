import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { z } from "zod";
const id = "01234567-1111-4222-8444-111111111111";
const email = "buyer@example.test";
const password = "example-test-only";
const codes = [],
  notices = [];
let changes = 0;
const auth = {
  async resetPasswordForEmail(address, options) {
    assert.equal(address, email);
    assert.equal(options.redirectTo, "https://ceylonra.com/auth/buyer");
    return {};
  },
  async signInWithPassword() {
    return {
      data: {
        user: { id, email_confirmed_at: true },
        session: { access_token: "fixture", expires_in: 300 },
      },
    };
  },
  async verifyOtp({ token, type }) {
    codes.push(type);
    return token === "123456"
      ? { data: { user: { id }, session: {} } }
      : { error: "expired" };
  },
  async updateUser(data) {
    changes++;
    assert.equal(data.password, password);
    return {};
  },
  async signOut(o) {
    assert.equal(o.scope, "local");
  },
};
const query = {
  from() {
    return this;
  },
  select() {
    return this;
  },
  eq() {
    return this;
  },
  single() {
    return { data: { id } };
  },
};
const code = readFileSync(
  "components/storefront/newline/buyerActions.js",
  "utf8",
)
  .replace(/^import .*$/gm, "")
  .replace("export async", "async");
const buyer = new Function(
  "z",
  "cookies",
  "createAdminClient",
  "buyerClient",
  "PLATFORM_URL",
  "shopNotice",
  "createVerifiedAccount",
  code + ";return buyerSession",
)(
  z,
  () => ({ set() {} }),
  () => query,
  () => ({ auth }),
  "https://ceylonra.com",
  (...args) => notices.push(args),
  async (a, b, c, n, t) =>
    t === "123456" ? { user: { id } } : { error: "missing verification" },
);
assert((await buyer(id, "register", { email, password })).error);
assert(
  (await buyer(id, "register", { email, password, signupCode: "123456" })).ok,
);
assert((await buyer(id, "verify", { email, token: "123456" })).done);
assert.equal(notices.length, 2);
assert((await buyer(id, "recover", { email })).message);
assert((await buyer(id, "reset", { email, token: "111111", password })).error);
assert.equal(changes, 0);
assert((await buyer(id, "reset", { email, token: "123456", password })).done);
assert.equal(changes, 1);
assert.deepEqual(codes, ["signup", "recovery", "recovery"]);
console.log(
  "Buyer signup, confirmation, recovery and invalid-code checks passed",
);
