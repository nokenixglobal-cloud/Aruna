//=============================================
// apps\web\shared\unit-features\transactions\components\TransactionStatusBadge.tsx
//=============================================

"use client";

import StatusPill from "@/components/ui/common/StatusPill";

import type {
  TransactionStatus,
} from "../types/Transactions.types";

import {
  TRANSACTION_STATUS_COLOR,
  TRANSACTION_STATUS_LABEL,
} from "../constants/transaction-status";

//======================================================
// PROPS
//======================================================

type Props = {
  status?: TransactionStatus;

  size?: "xs" | "sm" | "md";

  className?: string;
};

//======================================================
// PRESET
//======================================================

function getPreset(
  status: TransactionStatus,
) {
  switch (status) {
    case "completed":
      return "success" as const;

    case "cancelled":
      return "danger" as const;

    case "waiting_payment":
      return "pending" as const;

    case "paid":
      return "approved" as const;

    case "draft":
    default:
      return "draft" as const;
  }
}

//======================================================
// COMPONENT
//======================================================

export default function TransactionStatusBadge({
  status = "draft",
  size = "sm",
  className,
}: Props) {
  return (
		<StatusPill
			status={getPreset(status)}
			color={
				TRANSACTION_STATUS_COLOR[
					status
				]
			}
			label={
				TRANSACTION_STATUS_LABEL[
					status
				]
			}
			size={size}
			variant="soft"
			className={className}
		/>
  );
}