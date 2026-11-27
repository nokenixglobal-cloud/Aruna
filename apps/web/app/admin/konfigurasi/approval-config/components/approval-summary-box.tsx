// ==========================================================
// apps/web/app/admin/konfigurasi/approval-config/components/approval-summary-box.tsx
// ==========================================================

"use client";

import type {
  ReactNode,
} from "react";

import SummaryCard from "@/components/ui/cards/SummaryCard";


/* =====================================================
   PROPS
===================================================== */

interface ApprovalSummaryBoxProps {

  label:
    string;

  value:
    number;

  icon:
    ReactNode;

  success?:
    boolean;

}


/* =====================================================
   COMPONENT
===================================================== */

export default function ApprovalSummaryBox({

  label,

  value,

  icon,

  success = false,

}: ApprovalSummaryBoxProps) {

  return (

    <SummaryCard

      label={label}

      value={value}

      icon={icon}

      tone={
        success
          ? "success"
          : "neutral"
      }

      variant="glass"

      iconStyle="soft"

    />

  );

}

