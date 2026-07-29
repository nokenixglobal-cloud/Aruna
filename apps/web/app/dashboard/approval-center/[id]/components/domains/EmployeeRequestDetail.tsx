//==================================================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\[id]\components\domains\EmployeeRequestDetail.tsx
//==================================================================================================

"use client";

import { useEffect, useState } from "react";
import GlassCard from "@/components/ui/cards/GlassCard";
import type { Approval } from "../../../types/approval.types";

const API = process.env.NEXT_PUBLIC_API_URL;

/* ===== ROW HELPER ===== */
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

export default function EmployeeRequestDetail({
  entityId,
  approval,
}: {
  entityId: string;
  approval: Approval;
}) {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch(`${API}/company-hrd/employee-requests/${entityId}`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((d) => setData(d?.data ?? d));
  }, [entityId]);

  if (!data) return null;

  const jenis =
    data.request_type === "OVERTIME"
      ? "Lembur"
      : data.request_type === "IZIN"
      ? "Izin"
      : "Cuti";

  return (
    <GlassCard className="space-y-2">
      <h3 className="font-semibold mb-2">
        Detail Pengajuan Karyawan
      </h3>

      <Row label="Nama Karyawan" value={data.nama} />
      <Row label="Jenis Pengajuan" value={jenis} />
      <Row label="Tanggal" value={data.request_date} />
      <Row label="Alasan" value={data.reason} />

      <Row
        label="Status"
        value={
          approval.status === "approved"
            ? "Disetujui"
            : approval.status === "rejected"
            ? "Ditolak"
            : "Menunggu"
        }
      />
    </GlassCard>
  );
}