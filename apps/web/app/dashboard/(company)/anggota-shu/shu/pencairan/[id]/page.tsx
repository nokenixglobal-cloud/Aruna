//===============================================================
// apps\web\app\dashboard\anggota-shu\shu\pencairan\[id]\page.tsx
//===============================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  Send,
  User,
  Wallet,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import KeyValueRow from "@/components/ui/common/KeyValueRow";

type DetailPencairan = {
  shu_anggota_id: string;
  nomor_anggota: string;
  nama: string;
  email: string;
  no_hp: string;
  nominal_shu: number;
  metode_pencairan: string;
  status_pencairan: "belum" | "proses" | "cair";
};

export default function DetailPencairanSHUPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [data, setData] = useState<DetailPencairan | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/pencairan/detail/${id}`,
      { credentials: "include" }
    )
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading || !data) {
    return <div className="p-6 text-sm text-muted-foreground">Memuat data…</div>;
  }

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* HEADER */}
      <PageHeader
        title="Detail Pencairan SHU"
        subtitle={`Anggota ${data.nama}`}
        icon={<Wallet size={22} />}
        actions={
          <ActionButton
            variant="secondary"
            icon={<ArrowLeft size={14} />}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* RINGKASAN */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Nomor Anggota" value={data.nomor_anggota} />
        <StatCard
          title="Jumlah SHU"
          value={`Rp ${Number(data.nominal_shu).toLocaleString("id-ID")}`}
        />
        <StatCard
          title="Status"
          value={
            data.status_pencairan === "cair"
              ? "Dicairkan"
              : data.status_pencairan === "proses"
              ? "Disetujui"
              : "Draft"
          }
        />
      </div>

      {/* DETAIL ANGGOTA */}
      <GlassCard>
        <h3 className="flex items-center gap-2 font-semibold mb-4">
          <User size={18} /> Data Anggota
        </h3>

        <KeyValueRow label="Nama Anggota" value={data.nama} />
        <KeyValueRow label="Email" value={data.email ?? "-"} />
        <KeyValueRow label="No. HP" value={data.no_hp ?? "-"} />
      </GlassCard>

      {/* DETAIL PENCAIRAN */}
      <GlassCard>
        <h3 className="flex items-center gap-2 font-semibold mb-4">
          <Wallet size={18} /> Data Pencairan
        </h3>

        <KeyValueRow
          label="Metode Pencairan"
          value={data.metode_pencairan ?? "-"}
        />
        <KeyValueRow
          label="Jumlah SHU"
          value={`Rp ${Number(data.nominal_shu).toLocaleString("id-ID")}`}
        />
      </GlassCard>

      {/* ACTION */}
      <GlassCard>
        <div className="flex justify-end gap-2">
          <ActionButton
            variant="outline"
            icon={<CheckCircle size={16} />}
            disabled={data.status_pencairan !== "belum"}
            onClick={() =>
              fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/pencairan/${data.shu_anggota_id}/status`,
                {
                  method: "PATCH",
                  credentials: "include",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ status: "proses" }),
                }
              ).then(() => router.refresh())
            }
          >
            Setujui
          </ActionButton>

          <ActionButton
            icon={<Send size={16} />}
            disabled={data.status_pencairan !== "proses"}
            onClick={() =>
              fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/pencairan/${data.shu_anggota_id}/status`,
                {
                  method: "PATCH",
                  credentials: "include",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ status: "cair" }),
                }
              ).then(() => router.refresh())
            }
          >
            Tandai Dicairkan
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}