//=========================================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\[id]\components\domains\MutasiDetail.tsx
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

export default function MutasiDetail({
  entityId,
}: {
  entityId: string;
}) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH MUTASI ================= */
  useEffect(() => {
    if (!entityId) return;

    setLoading(true);

    fetch(`${API}/company-hrd/mutasi/${entityId}`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((res) => setData(res?.data ?? res))
      .finally(() => setLoading(false));
  }, [entityId]);

  if (loading) {
    return (
      <div className="p-4 text-muted-foreground">
        Memuat detail Mutasi…
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-4 text-muted-foreground">
        Data Mutasi tidak ditemukan
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* ================= DATA KARYAWAN ================= */}
      <GlassCard>
        <h3 className="font-semibold mb-4">Data Karyawan</h3>
        <Row label="Nama" value={data.nama} />
        <Row label="Email" value={data.email} />
        <Row label="Jabatan Saat Ini" value={data.jabatan_lama_name} />
        <Row label="Penempatan Saat Ini" value={data.penempatan_lama_name} />
      </GlassCard>

      {/* ================= DATA MUTASI ================= */}
      <GlassCard>
        <h3 className="font-semibold mb-4">Data Mutasi</h3>
        <Row label="Jabatan Baru" value={data.jabatan_baru_name} />
        <Row label="Penempatan Baru" value={data.penempatan_baru_name} />
        <Row label="Alasan Mutasi" value={data.alasan} />
        <Row label="Status" value={data.status} />
      </GlassCard>

      {/* ================= METADATA ================= */}
      <GlassCard>
        <h3 className="font-semibold mb-4">Metadata</h3>
        <Row
          label="Diajukan"
          value={
            data.created_at
              ? new Date(data.created_at).toLocaleString("id-ID")
              : "-"
          }
        />
        <Row
          label="Terakhir Update"
          value={
            data.updated_at
              ? new Date(data.updated_at).toLocaleString("id-ID")
              : "-"
          }
        />
      </GlassCard>
    </div>
  );
}