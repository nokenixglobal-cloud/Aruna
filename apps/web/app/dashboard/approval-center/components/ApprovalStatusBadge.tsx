//===================================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\components\ApprovalStatusBadge.tsx
//===================================================================================

"use client";

import StatusPill from "@/components/ui/common/StatusPill";

type Props = {
  status: "pending" | "approved" | "rejected";
};

export default function ApprovalStatusBadge({ status }: Props) {
  return <StatusPill status={status} />;
}
