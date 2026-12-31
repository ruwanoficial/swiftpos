"use client";
export default function AdminError({ reset }) {
  return (
    <div className="p-6">
      <h1>Couldn’t load this page</h1>
      <p className="ops-caption">Check your connection and try again.</p>
      <button
        className="mt-4 rounded-xl px-4 py-2 bg-blue-700 text-white"
        onClick={reset}
      >
        Try again
      </button>
    </div>
  );
}
