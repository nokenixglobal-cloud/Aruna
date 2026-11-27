// ==========================================================
// apps/web/app/admin/konfigurasi/approval-config/components/approval-config-empty.tsx
// ==========================================================

"use client";

import type { ReactNode } from "react";
import EmptyState from "@/components/ui/common/EmptyState";

/* =====================================================
   PROPS
===================================================== */

interface ApprovalConfigEmptyProps {
  icon: ReactNode;
  title?: string;
  message: string;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function ApprovalConfigEmpty({
  icon,
  title = "Belum ada menu",
  message,

}: ApprovalConfigEmptyProps) {

  return (

    <div
      className="
        rounded-2xl
        border
        border-dashed
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        px-5
        py-10
      "
    >

      <EmptyState
        icon={icon}
        title={title}
        description={message}
      />

    </div>

  );

}