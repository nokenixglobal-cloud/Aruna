//=============================================================================
// D:\aruna\apps\web\app\dashboard\keuangan\piutang\page.tsx
//=============================================================================

"use client";

import { useEffect, useState } from "react";
import {
  Clock,
  Wallet,
  AlertCircle,
  IdCardIcon,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import EmptyState from "@/components/ui/common/EmptyState";

/* ================= TYPES ================= */
type PiutangItem = {
  tanggal: string;
  pelanggan: string;
  sumber: string;
  nilai: number;
  jatuh_tempo: string;
  status: "belum_jatuh_tempo" | "jatuh_tempo";
};

export default function PiutangPage() {
  const [data, setData] = useState<PiutangItem[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH (DUMMY DATA) ================= */
  useEffect(() => {
    // nanti diganti endpoint /keuangan/piutang
    setData([
      {
        tanggal: "2025-01-05",
        pelanggan: "PT Nusantara Abadi",
        sumber: "Jasa Desain",
        nilai: 8000000,
        jatuh_tempo: "2025-02-05",
        status: "belum_jatuh_tempo",
      },
      {
        tanggal: "2024-12-10",
        pelanggan: "CV Maju Jaya",
        sumber: "Penjualan Produk",
        nilai: 12000000,
        jatuh_tempo: "2025-01-10",
        status: "jatuh_tempo",
      },
    ]);
    setLoading(false);
  }, []);

  const totalPiutang = data.reduce(
    (a, b) => a + b.nilai,
    0
  );

  const jatuhTempo = data.filter(
    (d) => d.status === "jatuh_tempo"
  ).length;

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Piutang"
        subtitle="Pendapatan usaha yang belum diterima"
        icon={<IdCardIcon size={24} />}
        className="mt-8"  
      />

      {/* STAT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Total Piutang"
          value={`Rp ${totalPiutang.toLocaleString("id-ID")}`}
          icon={Wallet}
          color="blue"
        />
        <StatCard
          title="Belum Jatuh Tempo"
          value={`${data.length - jatuhTempo}`}
          icon={Clock}
          color="green"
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
          Detail Piutang Usaha
        </h3>

        {loading && (
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Memuat data piutang...
          </p>
        )}

        {!loading && data.length === 0 && (
          <EmptyState
            title="Tidak ada piutang"
            description="Semua pendapatan telah diterima."
          />
        )}

        {!loading && data.length > 0 && (
          <div className="space-y-2">
            {/* HEADER */}
            <div
              className="
                grid grid-cols-[140px_1fr_1fr_160px_160px_140px]
                px-3 py-2 rounded-xl
                text-xs font-semibold
                text-gray-500 dark:text-slate-400
                bg-gray-50 dark:bg-slate-800/60
              "
            >
              <div>Tanggal</div>
              <div>Pelanggan</div>
              <div>Sumber</div>
              <div className="text-right">Nilai</div>
              <div>Jatuh Tempo</div>
              <div>Status</div>
            </div>

            {/* ROWS */}
            {data.map((d, i) => (
              <div
                key={i}
                className="
                  grid grid-cols-[140px_1fr_1fr_160px_160px_140px]
                  items-center
                  px-3 py-3 rounded-xl
                  border
                  bg-white dark:bg-slate-900
                  border-gray-200 dark:border-slate-700
                "
              >
                <div className="text-sm">
                  {d.tanggal}
                </div>
                <div className="font-medium">
                  {d.pelanggan}
                </div>
                <div className="text-sm">
                  {d.sumber}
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
                      d.status === "belum_jatuh_tempo"
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    }`}
                  >
                    {d.status === "belum_jatuh_tempo"
                      ? "Belum Jatuh Tempo"
                      : "Jatuh Tempo"}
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
