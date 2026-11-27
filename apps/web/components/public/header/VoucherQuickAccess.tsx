//=========================================================
// apps/web/components/public/header/VoucherQuickAccess.tsx
//=========================================================

"use client";

import Link from "next/link";
import { TicketPercent } from "lucide-react";

export default function VoucherQuickAccess() {
  return (
    <Link
      href="/voucher"
      className="
        group
        inline-flex
        items-center
        gap-1.5
        rounded-xl
        border
        border-[var(--brand-primary-soft)]
        bg-[var(--brand-primary-soft)]
        px-3
        py-1.5
        text-sm
        font-semibold
        text-[var(--brand-primary)]
        transition-all
        duration-200
        hover:-translate-y-0.5
        hover:border-[var(--brand-primary)]
        hover:bg-[var(--brand-primary-soft)]
        hover:shadow-sm
        active:scale-95
      "
    >
      <TicketPercent
        size={16}
        strokeWidth={2}
        className="
          shrink-0
          transition-transform
          duration-200
          group-hover:rotate-[-6deg]
        "
      />

      <span>
        Voucher
      </span>
    </Link>
  );
}