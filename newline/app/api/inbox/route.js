import { randomUUID } from "node:crypto";
import { readdir, readFile, writeFile, rename, mkdir } from "node:fs/promises";

import { authorized } from "../auth";
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const denied = () => new Response(null, { status: 401 });

export async function GET(req) {
  if (!authorized(req)) return denied();
  await mkdir("requests", { recursive: true });
  const records = [];
  for (const file of await readdir("requests")) {
    if (!file.endsWith(".json") || !uuid.test(file.slice(0, -5))) continue;
    const record = JSON.parse(await readFile("requests/" + file, "utf8"));
    records.push({ status: "New", ...record });
  }
  records.sort((a, b) => b.date.localeCompare(a.date));
  return Response.json(records, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function PATCH(req) {
  if (!authorized(req)) return denied();
  const { id, status } = (await req.json().catch(() => null)) || {};
  if (
    typeof id !== "string" ||
    !uuid.test(id) ||
    !["New", "Contacted", "Closed"].includes(status)
  )
    return new Response(null, { status: 400 });
  const file = "requests/" + id + ".json";
  const record = await readFile(file, "utf8").catch((err) => {
    if (err.code !== "ENOENT") throw err;
    return null;
  });
  if (!record) return new Response(null, { status: 404 });
  const temp = file + "." + randomUUID();
  await writeFile(
    temp,
    JSON.stringify({ ...JSON.parse(record), status }, null, 2),
  );
  await rename(temp, file);
  return new Response(null, { status: 204 });
}
