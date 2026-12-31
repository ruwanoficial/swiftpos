import DomainPanel from "@/components/DomainPanel";

export default function Domains() {
  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="font-bold text-2xl">Domain requests</h1>
      <p className="text-sm text-slate-600 mt-2 mb-6">
        Add the requested domain to the hosting project first. Publish the exact
        records for the shop owner, then verify DNS and HTTPS before confirming
        the connection.
      </p>
      <DomainPanel admin />
    </div>
  );
}
