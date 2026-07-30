//=========================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\rekrutmen-karyawan\preview\page.tsx
//=========================================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

/* ================= API ================= */
const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function ManPowerDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH DETAIL ================= */
  useEffect(() => {
    if (!id) return;

    setLoading(true);

    fetch(`${API}/company/manpower/${id}`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((res) => setData(res?.data ?? res))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="p-4 text-muted-foreground">Memuat detail...</div>;
  }

  if (!data) {
    return <div className="p-4 text-muted-foreground">Data tidak ditemukan</div>;
  }

  return (
    <div className="w-full px-4 pb-24 space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-lg font-semibold">Detail Man Power</h1>
        <ActionButton
          variant="outline"
          onClick={() => router.back()}
        >
          Kembali
        </ActionButton>
      </div>

      {/* DATA UTAMA */}
      <GlassCard>
        <h3 className="font-semibold mb-2">Data Utama</h3>
        <p>Nama: {data.nama || "-"}</p>
        <p>Email: {data.email || "-"}</p>
        <p>No HP: {data.no_hp || "-"}</p>
        <p>
          Jabatan: {data.jabatan_name || "-"}
        </p>
        <p>Status: {data.status}</p>
      </GlassCard>

      {/* KOMPETENSI */}
      <GlassCard>
        <h3 className="font-semibold mb-2">Kompetensi</h3>
        <p>Pendidikan: {data.pendidikan || "-"}</p>
        <p>Keahlian: {data.keahlian || "-"}</p>
        <p>Pengalaman: {data.pengalaman_tahun ?? 0} tahun</p>
      </GlassCard>
    </div>
  );
}
