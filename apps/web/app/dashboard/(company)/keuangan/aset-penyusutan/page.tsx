//=============================================================================
// D:\aruna\apps\web\app\dashboard\keuangan\aset-penyusutan\page.tsx
//=============================================================================

"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  ToolCase,
  Calendar,
  GitPullRequestDraftIcon,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import EmptyState from "@/components/ui/common/EmptyState";

/* ================= TYPES ================= */
type AsetItem = {
  nama: string;
  kategori: string;
  nilai_perolehan: number;
  tanggal_perolehan: string;
  masa_manfaat: number; // tahun
  nilai_residu: number;
};

export default function AsetPenyusutanPage() {
  const [data, setData] = useState<AsetItem[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH (DUMMY DATA) ================= */
  useEffect(() => {
    // nanti diganti endpoint /keuangan/aset
    setData([
      {
        nama: "Mesin Produksi A",
        kategori: "Mesin & Peralatan",
        nilai_perolehan: 120000000,
        tanggal_perolehan: "2023-01-01",
        masa_manfaat: 5,
        nilai_residu: 20000000,
      },
      {
        nama: "Kendaraan Operasional",
        kategori: "Kendaraan",
        nilai_perolehan: 180000000,
        tanggal_perolehan: "2024-06-01",
        masa_manfaat: 8,
        nilai_residu: 30000000,
      },
    ]);

    setLoading(false);
  }, []);

  /* ================= CALC ================= */
  const totalAset = data.reduce(
    (sum, a) => sum + a.nilai_perolehan,
    0
  );

  const penyusutanTahunan = data.reduce((sum, a) => {
    const depresiasi =
      (a.nilai_perolehan - a.nilai_residu) /
      a.masa_manfaat;
    return sum + depresiasi;
  }, 0);

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Aset & Penyusutan"
        subtitle="Pengelolaan aset tetap dan penyusutan"
        icon={<GitPullRequestDraftIcon size={24} />}
        className="mt-8"        
      />

      {/* STAT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Total Nilai Aset"
          value={`Rp ${totalAset.toLocaleString("id-ID")}`}
          icon={Building2}
          color="blue"
        />
        <StatCard
          title="Jumlah Aset"
          value={`${data.length}`}
          icon={ToolCase}
          color="green"
        />
        <StatCard
          title="Penyusutan / Tahun"
          value={`Rp ${Math.round(penyusutanTahunan).toLocaleString("id-ID")}`}
          icon={Calendar}
          color="purple"
        />
      </div>

      {/* TABLE */}
      <GlassCard className="space-y-4">
        <h3 className="font-bold text-lg">
          Daftar Aset Tetap
        </h3>

        {loading && (
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Memuat data aset...
          </p>
        )}

        {!loading && data.length === 0 && (
          <EmptyState
            title="Belum ada aset"
            description="Aset tetap akan muncul setelah dicatat."
          />
        )}

        {!loading && data.length > 0 && (
          <div className="space-y-2">
            {/* HEADER */}
            <div
              className="
                grid grid-cols-[1fr_160px_180px_140px_160px]
                px-3 py-2 rounded-xl
                text-xs font-semibold
                text-gray-500 dark:text-slate-400
                bg-gray-50 dark:bg-slate-800/60
              "
            >
              <div>Nama Aset</div>
              <div>Kategori</div>
              <div className="text-right">Nilai Perolehan</div>
              <div>Masa Manfaat</div>
              <div className="text-right">Penyusutan / Tahun</div>
            </div>

            {/* ROWS */}
            {data.map((a, i) => {
              const depresiasi =
                (a.nilai_perolehan - a.nilai_residu) /
                a.masa_manfaat;

              return (
                <div
                  key={i}
                  className="
                    grid grid-cols-[1fr_160px_180px_140px_160px]
                    items-center
                    px-3 py-3 rounded-xl
                    border
                    bg-white dark:bg-slate-900
                    border-gray-200 dark:border-slate-700
                  "
                >
                  <div className="font-medium">
                    {a.nama}
                  </div>
                  <div className="text-sm">
                    {a.kategori}
                  </div>
                  <div className="text-right font-semibold">
                    Rp {a.nilai_perolehan.toLocaleString("id-ID")}
                  </div>
                  <div className="text-sm">
                    {a.masa_manfaat} Tahun
                  </div>
                  <div className="text-right font-semibold text-red-600">
                    Rp {Math.round(depresiasi).toLocaleString("id-ID")}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
