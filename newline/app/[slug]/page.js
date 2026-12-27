import Store from "../store";
import { titles } from "../pages";
import { notFound } from "next/navigation";
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(titles).map((slug) => ({ slug }));
}
export async function generateMetadata({ params }) {
  return { title: titles[(await params).slug] };
}
export default async function Page({ params }) {
  const { slug } = await params;
  if (!Object.hasOwn(titles, slug)) notFound();
  return <Store key={slug} slug={slug} />;
}
