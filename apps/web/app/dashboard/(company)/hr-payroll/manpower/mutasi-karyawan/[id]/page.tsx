//===================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\mutasi-karyawan\[id]\page.tsx
//===================================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

const Row = ({ label, value }: any) => (
  <div className="grid grid-cols-[180px_12px_1fr] text-sm">
    <span className="text-muted-foreground">{label}</span>
    <span>:</span>
    <span>{value ?? "-"}</span>
  </div>
);

export default function DetailMutasiPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (!id) return;

    fetch(`${API}/company-hrd/mutasi/${id}`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((r) => setData(r?.data ?? r));
  }, [id]);

  if (!data)
    return (
      <div className="p-6 text-muted-foreground">
        Memuat detail mutasi...
      </div>
    );

  return (
    <div className="px-4 pb-24 space-y-6">
      <PageHeader
        title="Detail Mutasi"
        subtitle="Informasi pengajuan mutasi karyawan"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      <GlassCard className="space-y-4">
        <Row label="Nama Karyawan" value={data.nama} />
        <Row label="Jabatan Lama" value={data.jabatan_lama} />
        <Row label="Jabatan Baru" value={data.jabatan_baru} />
        <Row label="Penempatan Baru" value={data.penempatan_baru} />
        <Row label="Alasan" value={data.alasan} />
        <Row label="Status Approval" value={data.status} />
        <Row
          label="Tanggal Pengajuan"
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