//=========================================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\[id]\components\domains\JabatanDetail.tsx
//=========================================================================================

"use client";

import { useEffect, useState } from "react";
import GlassCard from "@/components/ui/cards/GlassCard";
import type { Approval } from "../../../types/approval.types";

const API = process.env.NEXT_PUBLIC_API_URL;

/* ===== ROW HELPER (SEJAJAR & BERWARNA) ===== */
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

export default function JabatanDetail({
  entityId,
  approval,
}: {
  entityId: string;
  approval: Approval;
}) {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch(`${API}/company-hrd/jabatan/${entityId}`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((d) => setData(d?.data ?? d));
  }, [entityId]);

  if (!data) return null;

  return (
    <GlassCard className="space-y-2">
      <h3 className="font-semibold mb-2">Detail Jabatan</h3>

      <Row label="Nama Jabatan" value={data.name} />
      <Row label="Deskripsi" value={data.description} />
      <Row label="Level" value={data.level} />

      {/* ✅ STATUS BERDASARKAN APPROVAL */}
      <Row
        label="Status Jabatan"
        value={
          approval.status === "approved"
            ? "Aktif"
            : "Belum Aktif"
        }
      />
    </GlassCard>
  );
}