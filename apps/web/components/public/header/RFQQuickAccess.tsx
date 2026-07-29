//==========================================================
// D:\aruna\apps\web\components\public\header\RFQButton.tsx
//==========================================================

"use client";

import { ClipboardList } from "lucide-react";
import Link from "next/link";

export default function RFQQuickAccess() {
  return (
    <Link
      href="/rfq-center"
      className="flex items-center gap-1 px-3 py-1.5 rounded-lg 
                 bg-indigo-50 dark:bg-indigo-900/20 
                 text-indigo-700 dark:text-indigo-300 
                 hover:scale-105 transition text-sm font-semibold"
    >
      <ClipboardList size={16} />
      RFQ Center
    </Link>
  );
}
