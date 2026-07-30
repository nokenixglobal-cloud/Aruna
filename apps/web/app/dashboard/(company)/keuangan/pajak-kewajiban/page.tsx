//=============================================================================
// apps\web\app\dashboard\(company)\keuangan\pajak-kewajiban\page.tsx
//=============================================================================

"use client";

import { useEffect, useState } from "react";
import {
  Receipt,
  Calendar,
  AlertCircle,
  CarTaxiFront,
  WalletCardsIcon,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import EmptyState from "@/components/ui/common/EmptyState";

/* ================= TYPES ================= */
type PajakItem = {
  periode: string;
  jenis: string;
  nilai: number;
  jatuh_tempo: string;
  status: "belum_dibayar" | "dibayar" | "jatuh_tempo";
};

export default function PajakKewajibanPage() {
  const [data, setData] = useState<PajakItem[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH (DUMMY DATA) ================= */
  useEffect(() => {
    // nanti diganti endpoint /keuangan/pajak-kewajiban
    setData([
      {
        periode: "Jan 2025",
        jenis: "PPh 21",
        nilai: 4200000,
        jatuh_tempo: "2025-02-10",
        status: "belum_dibayar",
      },
      {
        periode: "Jan 2025",
        jenis: "PPN",
        nilai: 7800000,
        jatuh_tempo: "2025-02-15",
        status: "jatuh_tempo",
      },
      {
        periode: "Des 2024",
        jenis: "PPh Badan",
        nilai: 12000000,
        jatuh_tempo: "2025-01-30",
        status: "dibayar",
      },
    ]);
    setLoading(false);
  }, []);

  const outstanding = data.filter(
    (d) => d.status !== "dibayar"
  );

  const totalPajak = outstanding.reduce(
    (a, b) => a + b.nilai,
    0
  );

  const jatuhTempo = outstanding.filter(
    (d) => d.status === "jatuh_tempo"
  ).length;

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Pajak & Kewajiban"
        subtitle="Kewajiban pajak dan pelaporan perusahaan"
        icon={<WalletCardsIcon size={24} />}
        className="mt-8"          
      />

      {/* STAT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Total Pajak Terutang"
          value={`Rp ${totalPajak.toLocaleString("id-ID")}`}
          icon={Receipt}
          color="red"
        />
        <StatCard
          title="Belum Dibayar"
          value={`${outstanding.length}`}
          icon={Calendar}
          color="blue"
        />
        <StatCard
          title="Jatuh Tempo"
          value={`${jatuhTempo}`}
          icon={AlertCircle}
          color="red"
        />
      </div>

      {/* TABLE */}
      <GlassCard className="space-y-4">
        <h3 className="font-bold text-lg">
          Detail Pajak & Kewajiban
        </h3>

        {loading && (
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Memuat data pajak...
          </p>
        )}

        {!loading && data.length === 0 && (
          <EmptyState
            title="Tidak ada kewajiban pajak"
            description="Semua kewajiban pajak telah diselesaikan."
          />
        )}

        {!loading && data.length > 0 && (
          <div className="space-y-2">
            {/* HEADER */}
            <div
              className="
                grid grid-cols-[140px_160px_160px_160px_140px]
                px-3 py-2 rounded-xl
                text-xs font-semibold
                text-gray-500 dark:text-slate-400
                bg-gray-50 dark:bg-slate-800/60
              "
            >
              <div>Periode</div>
              <div>Jenis Pajak</div>
              <div className="text-right">Nilai</div>
              <div>Jatuh Tempo</div>
              <div>Status</div>
            </div>

            {/* ROWS */}
            {data.map((d, i) => (
              <div
                key={i}
                className="
                  grid grid-cols-[140px_160px_160px_160px_140px]
                  items-center
                  px-3 py-3 rounded-xl
                  border
                  bg-white dark:bg-slate-900
                  border-gray-200 dark:border-slate-700
                "
              >
                <div className="text-sm">
                  {d.periode}
                </div>
                <div className="font-medium">
                  {d.jenis}
                </div>
                <div className="text-right font-semibold">
                  Rp {d.nilai.toLocaleString("id-ID")}
                </div>
                <div className="text-sm">
                  {d.jatuh_tempo}
                </div>
                <div>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      d.status === "dibayar"
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : d.status === "jatuh_tempo"
                        ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                        : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                    }`}
                  >
                    {d.status === "dibayar"
                      ? "Dibayar"
                      : d.status === "jatuh_tempo"
                      ? "Jatuh Tempo"
                      : "Belum Dibayar"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
