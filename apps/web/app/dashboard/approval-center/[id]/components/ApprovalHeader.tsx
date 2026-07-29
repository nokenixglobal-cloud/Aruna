//==============================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\components\ApprovalHeader.tsx
//==============================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import type { Approval } from "../../types/approval.types";

type Props = {
  approval: Approval;
};

export default function ApprovalHeader({ approval }: Props) {
  return (
    <GlassCard>
      <div className="flex justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold">Detail Approval</h2>
          <p className="text-sm text-muted-foreground">
            Diajukan pada{" "}
            {approval.created_at
              ? new Date(approval.created_at).toLocaleString("id-ID")
              : "-"}
          </p>
        </div>

        <StatusPill status={approval.status} />
      </div>
    </GlassCard>
  );
}