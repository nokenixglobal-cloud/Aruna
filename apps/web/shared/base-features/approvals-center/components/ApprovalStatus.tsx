// ============================================================
// apps\web\shared\base-features\approvals-center\components\ApprovalStatus.tsx
// ============================================================

"use client";

import {
  Ban,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";

import StatusPill from "@/components/ui/common/StatusPill";

import type {
  ApprovalRequestStatus,
} from "../types/approval.types";

import {
  APPROVAL_STATUS_LABEL,
} from "../utils/approval.constants";

// ============================================================
// PROPS
// ============================================================

interface Props {
  status: ApprovalRequestStatus;

  size?:
    | "xs"
    | "sm"
    | "md";

  variant?:
    | "soft"
    | "solid"
    | "outline";

  className?: string;

  showIcon?: boolean;
}

// ============================================================
// ICON
// ============================================================

function getStatusIcon(
  status: ApprovalRequestStatus,
) {
  switch (status) {
    case "APPROVED":
      return CheckCircle2;

    case "REJECTED":
      return XCircle;

    case "CANCELLED":
      return Ban;

    case "PENDING":
    default:
      return Clock3;
  }
}

// ============================================================
// COMPONENT
// ============================================================

export default function ApprovalStatus({
  status,
  size = "sm",
  variant = "soft",
  className,
  showIcon = true,
}: Props) {
  const Icon =
    getStatusIcon(status);

  return (
    <StatusPill
      status={
        status.toLowerCase()
      }
      label={
        APPROVAL_STATUS_LABEL[
          status
        ]
      }
      size={size}
      variant={variant}
      className={className}
      icon={
        showIcon ? (
          <Icon size={13} />
        ) : undefined
      }
    />
  );
}