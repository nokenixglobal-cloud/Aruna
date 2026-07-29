//===============================================================================================
//D:\aruna\apps\web\app\dashboard\approval-center\[id]\components\domains\AnggotaMutasiDetail.tsx
//===============================================================================================

"use client";

import { useEffect, useState } from "react";
import GlassCard from "@/components/ui/cards/GlassCard";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function AnggotaMutasiDetail({ entityId }: { entityId: string }) {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch(`${API}/koperasi/anggota-mutasi/${entityId}`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((d) => setData(d?.data ?? d));
  }, [entityId]);

  if (!data) return null;

  return (
    <GlassCard>
      <h3 className="font-semibold mb-2">Detail Mutasi Anggota</h3>
      <p><b>Nama:</b> {data.anggota?.nama}</p>
      <p><b>Nomor Anggota:</b> {data.anggota?.nomor_anggota}</p>
      <p>
        <b>Status:</b> {data.status_sebelum || "-"} → {data.status_sesudah}
      </p>
    </GlassCard>
  );
}
