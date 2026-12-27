import { timingSafeEqual } from "node:crypto";
export function authorized(req) {
  const key = process.env.NEWLINE_ADMIN_KEY;
  if (!key) return false;
  const expected = Buffer.from("Bearer " + key);
  const actual = Buffer.from(req.headers.get("authorization") || "");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
