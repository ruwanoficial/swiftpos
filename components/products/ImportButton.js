"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import dynamic from "next/dynamic";

const CSVImportModal = dynamic(() => import("./CSVImportModal"), { ssr: false });

export default function ImportButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-white/15 transition-colors">
        <Upload className="w-4 h-4" />
        Import CSV
      </button>
      {open && <CSVImportModal onClose={() => setOpen(false)} />}
    </>
  );
}
