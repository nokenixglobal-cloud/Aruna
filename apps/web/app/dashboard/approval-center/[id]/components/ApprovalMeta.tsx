//============================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\components\ApprovalMeta.tsx
//============================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import type { Approval } from "../../types/approval.types";

/* ===== ROW HELPER (COLORED) ===== */
const Row = ({
  label,
  value,
}: {
  label: string;
  value?: any;
}) => (
  <div className="grid grid-cols-[160px_12px_1fr] gap-y-1 text-sm">
    <span className="text-muted-foreground">{label}</span>
    <span className="text-muted-foreground">:</span>
    <span className="font-medium text-foreground">
      {value ?? "-"}
    </span>
  </div>
);

type Props = {
  approval: Approval & {
    requested_by_name?: string | null;
    approved_by_name?: string | null;
  };
};

export default function ApprovalMeta({ approval }: Props) {
  return (
    <GlassCard className="space-y-2">
      <Row label="ID Approval" value={approval.id} />
      <Row label="Jenis" value={approval.entity_type} />
      <Row label="ID Entitas" value={approval.entity_id} />

      <Row
        label="Diajukan oleh"
        value={approval.requested_by_name || "Sistem"}
      />

      <Row
        label="Disetujui oleh"
        value={approval.approved_by_name || "-"}
      />

      <Row
        label="Tanggal Pengajuan"
        value={
          approval.created_at
            ? new Date(approval.created_at).toLocaleString("id-ID")
            : "-"
        }
      />

      <Row
        label="Tanggal Persetujuan"
        value={
          approval.approved_at
            ? new Date(approval.approved_at).toLocaleString("id-ID")
            : "-"
        }
      />
    </GlassCard>
  );
}