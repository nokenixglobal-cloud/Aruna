//=====================================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\components\ApprovalDetailSection.tsx
//=====================================================================================

"use client";

import SectionTitle from "@/components/ui/common/SectionTitle";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import StatusPill from "@/components/ui/common/StatusPill";

type Props = {
  loading: boolean;
  entityType: string;
  status: "pending" | "approved" | "rejected";
  detail: any;
};

export default function ApprovalDetailSection({
  loading,
  entityType,
  status,
  detail,
}: Props) {
  if (loading) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        Memuat detail…
      </div>
    );
  }

  return (
    <>
      <SectionTitle title="Informasi Pengajuan" />
      <KeyValueRow label="Jenis" value={entityType} />
      <KeyValueRow
        label="Status"
        value={status}
      />
      <StatusPill status={status} />

      <SectionTitle title="Data Subjek" />
      <KeyValueRow label="Nama" value={detail?.nama || "-"} />
      <KeyValueRow label="Email" value={detail?.email || "-"} />
      <KeyValueRow label="Jabatan" value={detail?.jabatan_name || "-"} />
    </>
  );
}
