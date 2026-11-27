//=====================================================
// apps/web/components/public/header/RFQQuickAccess.tsx
//=====================================================

"use client";

import Link from "next/link";
import { ClipboardList } from "lucide-react";

export default function RFQQuickAccess() {
  return (
    <Link
      href="/rfq-center"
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
      <ClipboardList
        size={16}
        className="
          shrink-0
          transition-transform
          duration-200
          group-hover:scale-110
        "
      />

      <span>
        RFQ Center
      </span>
    </Link>
  );
}