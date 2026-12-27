import {
  mkdir,
  readFile,
  writeFile,
  rename,
  readdir,
  unlink,
} from "node:fs/promises";
import { authorized } from "../auth";
const folder = "requests/feedback";
const validId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
export async function GET() {
  const files = await readdir(folder).catch((e) => {
    if (e.code === "ENOENT") return [];
    throw e;
  });
  const rows = [];
  for (const file of files) {
    if (!file.endsWith(".json") || !validId.test(file.slice(0, -5))) continue;
    const { id, name, quote, rating, date } = JSON.parse(
      await readFile(folder + "/" + file, "utf8"),
    );
    rows.push({ id, name, quote, rating, date });
  }
  return Response.json(
    rows.sort((a, b) => b.date.localeCompare(a.date)),
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(req) {
  if (!authorized(req)) return new Response(null, { status: 401 });
  const { name, quote, rating, permission } =
    (await req.json().catch(() => null)) || {};
  if (
    !permission ||
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 70 ||
    typeof quote !== "string" ||
    !quote.trim() ||
    quote.length > 800 ||
    !(
      rating === null ||
      (Number.isInteger(rating) && rating >= 1 && rating <= 5)
    )
  )
    return new Response(null, { status: 400 });
  const row = {
    name: name.trim(),
    quote: quote.trim(),
    rating,
    date: new Date(),
    id: crypto.randomUUID(),
  };
  await mkdir(folder, { recursive: true });
  const path = folder + "/" + row.id;
  await writeFile(path + ".tmp", JSON.stringify(row));
  await rename(path + ".tmp", path + ".json");
  return Response.json(row, { status: 201 });
}
export async function DELETE(req) {
  if (!authorized(req)) return new Response(null, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!validId.test(id)) return new Response(null, { status: 400 });
  await unlink(folder + "/" + id + ".json").catch((e) => {
    if (e.code !== "ENOENT") throw e;
  });
  return new Response(null, { status: 204 });
}
