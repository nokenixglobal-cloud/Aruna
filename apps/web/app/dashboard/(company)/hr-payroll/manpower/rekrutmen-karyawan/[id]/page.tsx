//======================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\rekrutmen-karyawan\[id]\page.tsx
//======================================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import { ArrowLeft } from "lucide-react";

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

    fetch(`${API}/company-hrd/manpower/${id}`, {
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
    <div className="w-full px-4 pt-8 pb-24 space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-lg font-semibold">Detail Man Power</h1>
                  <ActionButton 
            variant="secondary" 
            icon={ArrowLeft} 
            className="w-40 justify-center"
            onClick={() => router.back()}>
            Kembali
          </ActionButton>
      </div>

      {/* ================= DATA UTAMA ================= */}
      <GlassCard>
        <h3 className="font-semibold mb-4">Data Utama</h3>
        <Row label="Nama" value={data.nama} />
        <Row label="Email" value={data.email} />
        <Row label="No HP" value={data.no_hp} />
        <Row label="Alamat" value={data.alamat} />
        <Row label="Status" value={data.status} />
      </GlassCard>

      {/* ================= DATA IDENTITAS ================= */}
      <GlassCard>
        <h3 className="font-semibold mb-4">Data Identitas</h3>
        <Row label="NIK" value={data.nik} />
        <Row label="NPWP" value={data.npwp} />
        <Row label="Tempat Lahir" value={data.tempat_lahir} />
        <Row
          label="Tanggal Lahir"
          value={
            data.tanggal_lahir
              ? new Date(data.tanggal_lahir).toLocaleDateString("id-ID")
              : "-"
          }
        />
      </GlassCard>

      {/* ================= KOMPETENSI ================= */}
      <GlassCard>
        <h3 className="font-semibold mb-4">Kompetensi</h3>
        <Row label="Pendidikan" value={data.pendidikan} />
        <Row label="Keahlian" value={data.keahlian} />
        <Row
          label="Pengalaman"
          value={`${data.pengalaman_tahun ?? 0} tahun`}
        />
        <Row label="Sertifikasi" value={data.sertifikasi} />
        <Row label="Nomor Sertifikat" value={data.nomor_sertifikat} />
      </GlassCard>

      {/* ================= PENEMPATAN & METADATA ================= */}
      <GlassCard>
        <h3 className="font-semibold mb-4">Penempatan & Metadata</h3>
        <Row label="Jabatan" value={data.jabatan_name} />
        <Row label="Penempatan" value={data.penempatan_name} />
        <Row label="Tipe Penempatan" value={data.penempatan_type} />        
        <Row label="Alasan Penempatan" value={data.alasan_penempatan} />
        <Row
          label="Dibuat"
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