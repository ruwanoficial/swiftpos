import Directory from "../Directory";
import { adminDb, loadShops } from "../data";
export const metadata = { title: "Shops · Ceylonra" };
export default async function Shops({ searchParams }) {
  const db = await adminDb();
  const rows = await loadShops(db, Date.now());
  return <Directory rows={rows} initial={(await searchParams).filter} />;
}
