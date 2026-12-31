import DomainPanel from "@/components/DomainPanel";
export default async function Domains({ searchParams }) {
  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-8">
      <h1>Domains</h1>
      <p className="ops-caption">
        Manage website and POS addresses across all shops.
      </p>
      <DomainPanel admin actionOnly={(await searchParams).view === "action"} />
    </div>
  );
}
