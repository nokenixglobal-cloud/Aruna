// ============================================================
// apps\web\shared\base-features\approvals\components\ApprovalStatus.tsx
// ============================================================

"use client";

import StatusPill from "@/components/ui/common/StatusPill";

import {
  ApprovalStatus as ApprovalStatusType,
} from "../types/approval.types";

// ============================================================
// PROPS
// ============================================================

interface Props {
  status: ApprovalStatusType;

  size?: "xs" | "sm" | "md";

  variant?: "soft" | "solid" | "outline";

  className?: string;
}

// ============================================================
// COMPONENT
// ============================================================

export default function ApprovalStatus({
  status,
  size = "sm",
  variant = "soft",
  className,
}: Props) {
  return (
    <StatusPill
      status={status}
      size={size}
      variant={variant}
      className={className}
    />
  );
}
