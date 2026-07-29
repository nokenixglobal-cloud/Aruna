//===========================================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\[id]\components\domains\StrukturDetail.tsx
//===========================================================================================

//=========================================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\[id]\components\domains\StrukturDetail.tsx
//=========================================================================================

"use client";

import { useEffect, useState } from "react";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ================= API ================= */
const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/* ================= HELPER ROW ================= */
const Row = ({ label, value }: { label: string; value?: any }) => (
  <div className="grid grid-cols-[180px_12px_1fr] gap-y-1 text-sm">
    <span className="text-muted-foreground">{label}</span>
    <span>:</span>
    <span>{value ?? "-"}</span>
  </div>
);

export default function StrukturDetail({
  entityId,
}: {
  entityId: string;
}) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH STRUKTUR ================= */
  useEffect(() => {
    if (!entityId) return;

    setLoading(true);

    fetch(`${API}/company-hrd/struktur-posisi/${entityId}`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((res) => setData(res?.data ?? res))
      .finally(() => setLoading(false));
  }, [entityId]);

  if (loading) {
    return (
      <div className="p-4 text-muted-foreground">
        Memuat detail Struktur…
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-4 text-muted-foreground">
        Data Struktur tidak ditemukan
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <GlassCard>
        <h3 className="font-semibold mb-4">Detail Struktur Posisi</h3>

        <Row label="Jabatan" value={data.jabatan_name} />
        <Row label="Level Posisi" value={data.level_posisi} />
				<Row label="Company" value={data.company_name} />

				<Row
					label="Unit Usaha"
					value={data.unit_usaha ?? "-"}
				/>
        <Row label="Parent ID" value={data.parent_id} />
        <Row label="Status Approval" value={data.approval_status} />
        <Row
          label="Dibuat"
          value={
            data.created_at
              ? new Date(data.created_at).toLocaleString("id-ID")
              : "-"
          }
        />
      </GlassCard>
    </div>
  );
}