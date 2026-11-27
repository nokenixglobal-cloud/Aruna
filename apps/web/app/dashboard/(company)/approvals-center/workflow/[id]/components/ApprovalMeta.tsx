//============================================================================
// apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\components\ApprovalMeta.tsx
//============================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import type { Approval } from "../../types/approval.types";

/* ============================================================================
   ROW HELPER
============================================================================ */

const Row = ({
  label,
  value,
}: {
  label: string;
  value?: React.ReactNode;
}) => (
  <div
    className="
      grid
      grid-cols-[minmax(120px,160px)_12px_minmax(0,1fr)]
      gap-y-1
      rounded-xl
      px-2
      py-2
      text-sm
      transition-colors
      hover:bg-[var(--surface-soft)]
    "
  >
    {/* LABEL */}
    <span
      className="
        font-medium
        text-[var(--text-soft)]
      "
    >
      {label}
    </span>

    {/* SEPARATOR */}
    <span
      className="
        text-[var(--text-soft)]
      "
    >
      :
    </span>

    {/* VALUE */}
    <span
      className="
        min-w-0
        break-words
        font-semibold
        text-[var(--fg)]
      "
    >
      {value ?? "-"}
    </span>
  </div>
);

type Props = {
  approval: Approval & {
    requested_by_name?: string | null;
    requested_by_email?: string | null;
    approved_by_name?: string | null;
  };
};

export default function ApprovalMeta({
  approval,
}: Props) {
  return (
    <GlassCard
      className="
        space-y-1
        overflow-hidden
      "
    >
      {/* HEADER */}

      <div
        className="
          mb-3
          flex
          items-center
          gap-3
          border-b
          border-[var(--border-soft)]
          px-2
          pb-3
        "
      >
        <div
          className="
            h-8
            w-1
            rounded-full
          "
          style={{
            background:
              "var(--primary)",
          }}
        />

        <div>
          <h3
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Informasi Approval
          </h3>

          <p
            className="
              mt-0.5
              text-[10px]
              text-[var(--text-soft)]
            "
          >
            Detail pengajuan dan persetujuan
          </p>
        </div>
      </div>

      {/* META */}

      <Row
        label="ID Approval"
        value={approval.id}
      />

      <Row
        label="Jenis"
        value={approval.entity_type === "team_access"
          ? "Perubahan Akses Tim"
          : approval.entity_type === "company_mutasi"
            ? "Mutasi Karyawan"
            : approval.entity_type}
      />

      <Row
        label="ID Entitas"
        value={approval.entity_id}
      />

      <Row
        label="Diajukan oleh"
        value={
          approval.requested_by_name ||
          approval.requested_by_email ||
          approval.requested_by ||
          "Pemohon tidak ditemukan"
        }
      />

      <Row
        label="Disetujui oleh"
        value={
          approval.approved_by_name ||
          "-"
        }
      />

      <Row
        label="Tanggal Pengajuan"
        value={
          approval.created_at
            ? new Date(
                approval.created_at,
              ).toLocaleString("id-ID")
            : "-"
        }
      />

      <Row
        label="Tanggal Persetujuan"
        value={
          approval.approved_at
            ? new Date(
                approval.approved_at,
              ).toLocaleString("id-ID")
            : "-"
        }
      />

      {approval.note?.trim() && (
        <Row
          label="Catatan Approver"
          value={
            <span className="block whitespace-pre-wrap font-medium">
              {approval.note.trim()}
            </span>
          }
        />
      )}
    </GlassCard>
  );
}
