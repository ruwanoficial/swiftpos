import { mkdir, writeFile, rename } from "node:fs/promises";
import { item } from "../../catalog";
export async function POST(req) {
  const bad = () =>
    Response.json({ error: "Check the form and try again." }, { status: 400 });
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 10000
  )
    return bad();
  const data = await req.json().catch(() => null);
  if (!data) return bad();
  const { name, phone, message, cart, address, city, postalCode, payment } =
    data;
  const valid = (v, max, min = 1) =>
    typeof v === "string" && v.length <= max && v.trim().length >= min;
  if (
    !valid(name, 100) ||
    !valid(phone, 20) ||
    !/^\+?[0-9 ]{7,20}$/.test(phone) ||
    phone.replace(/\D/g, "").length < 7 ||
    !valid(message, 800, 0)
  )
    return bad();
  const lines = [];
  const record = {
    id: crypto.randomUUID(),
    date: new Date(),
    name: name.trim(),
    phone,
    message,
    lines,
  };
  if (cart !== undefined) {
    if (
      !cart ||
      typeof cart !== "object" ||
      Array.isArray(cart) ||
      payment !== "COD" ||
      !valid(address, 250, 5) ||
      !valid(city, 80) ||
      !valid(postalCode, 12, 0) ||
      data.agreed !== true
    )
      return bad();
    for (const [key, qty] of Object.entries(cart)) {
      const p = item(key);
      if (!p || !Number.isInteger(qty) || qty < 1 || qty > 99) return bad();
      lines.push({ product: p[1], spec: p[2], unitPrice: p[3], qty });
    }
    if (!lines.length) return bad();
    record.delivery = {
      address,
      city,
      postalCode,
      payment: "Cash on delivery",
      courier: "Prompt Express",
      feePaidBy: "Buyer",
    };
  } else if (!message.trim() || payment !== undefined) return bad();
  if (data.subject !== undefined) {
    if (
      cart !== undefined ||
      !["Business quote", "Repair"].includes(data.subject)
    )
      return bad();
    record.subject = data.subject;
    if (data.subject === "Business quote") {
      if (!valid(data.company, 100)) return bad();
      record.company = data.company.trim();
    }
  }
  await mkdir("requests", { recursive: true });
  const path = "requests/" + record.id;
  await writeFile(path + ".tmp", JSON.stringify(record, null, 2));
  await rename(path + ".tmp", path + ".json");
  return Response.json({ id: record.id.slice(0, 8) });
}
