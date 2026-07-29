//==================================================================
// D:\aruna\apps\web\components\public\header\VoucherQuickAccess.tsx
//==================================================================


"use client";

import { TicketPercent } from "lucide-react";
import Link from "next/link";

export default function VoucherQuickAccess() {
  return (
    <Link
      href="/voucher"
      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 hover:scale-105 transition text-sm font-semibold"
    >
      <TicketPercent size={16} />
      Voucher
    </Link>
  );
}
