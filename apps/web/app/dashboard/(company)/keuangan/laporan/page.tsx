//===========================================================
// apps\web\app\dashboard\(company)\keuangan\laporan\page.tsx
//===========================================================

"use client";

import { useEffect, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  FileBarChart2,
  BarChart3,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import RevenueChart from "@/components/ui/charts/RevenueChart";
import EmptyState from "@/components/ui/common/EmptyState";

/* ================= TYPES ================= */

type Summary = {
  pendapatan: number;
  beban: number;
  laba: number;
  kas: number;
};

/* ================= UTILS ================= */

const formatRupiah = (value: number) =>
  `Rp ${value.toLocaleString("id-ID")}`;

/* ================= PAGE ================= */

export default function LaporanKeuanganPage() {
  const [summary, setSummary] =
    useState<Summary | null>(null);

  const [loading, setLoading] =
    useState(true);

  /* ================= FETCH ================= */

  useEffect(() => {
    // TODO:
    // Ganti dengan endpoint laporan keuangan
    // ketika API sudah tersedia.

    setSummary({
      pendapatan: 45000000,
      beban: 32000000,
      laba: 13000000,
      kas: 28000000,
    });

    setLoading(false);
  }, []);

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <div
        className="
          flex
          min-h-[240px]
          items-center
          justify-center
          px-4
          py-10
        "
      >
        <div
          className="
            flex
            items-center
            gap-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-5
            py-4
            text-sm
            text-[var(--text-soft)]
          "
        >
          <span
            className="
              h-2
              w-2
              animate-pulse
              rounded-full
              bg-[var(--primary)]
            "
          />

          Memuat laporan keuangan...
        </div>
      </div>
    );
  }

  /* ================= EMPTY ================= */

  if (!summary) {
    return (
      <EmptyState
        title="Laporan belum tersedia"
        description="Data keuangan belum lengkap untuk ditampilkan."
      />
    );
  }

  /* ================= RENDER ================= */

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <PageHeader
        title="Laporan Keuangan"
        subtitle="Ringkasan keuangan perusahaan"
        icon={<BarChart3 size={24} />}
        className="mt-6"
      />

      {/* =================================================
          STAT UTAMA
      ================================================= */}

      <div
        className="
          grid
          grid-cols-1
          gap-4
          sm:grid-cols-2
          lg:grid-cols-4
        "
      >
        <StatCard
          title="Pendapatan"
          value={formatRupiah(summary.pendapatan)}
          icon={TrendingUp}
          color="green"
        />

        <StatCard
          title="Beban"
          value={formatRupiah(summary.beban)}
          icon={TrendingDown}
          color="red"
        />

        <StatCard
          title="Laba Bersih"
          value={formatRupiah(summary.laba)}
          icon={FileBarChart2}
          color={
            summary.laba >= 0
              ? "blue"
              : "red"
          }
        />

        <StatCard
          title="Saldo Kas"
          value={formatRupiah(summary.kas)}
          icon={Wallet}
          color="purple"
        />
      </div>

      {/* =================================================
          GRAFIK
      ================================================= */}

      <GlassCard
        className="
          overflow-hidden
          space-y-5
        "
      >
        <div
          className="
            flex
            items-center
            gap-3
          "
        >
          <div
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <BarChart3 size={18} />
          </div>

          <div>
            <h3
              className="
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              Tren Keuangan
            </h3>

            <p
              className="
                mt-0.5
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              Perkembangan kondisi keuangan
              perusahaan
            </p>
          </div>
        </div>

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-3
          "
        >
          <RevenueChart />
        </div>
      </GlassCard>

      {/* =================================================
          RINGKASAN EKSEKUTIF
      ================================================= */}

      <GlassCard
        className="
          overflow-hidden
          space-y-5
        "
      >
        <div
          className="
            flex
            items-center
            gap-3
          "
        >
          <div
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <FileBarChart2 size={18} />
          </div>

          <div>
            <h3
              className="
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              Ringkasan Eksekutif
            </h3>

            <p
              className="
                mt-0.5
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              Ikhtisar kondisi keuangan periode berjalan
            </p>
          </div>
        </div>

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-5
          "
        >
          <p
            className="
              text-sm
              leading-7
              text-[var(--text-muted)]
            "
          >
            Pada periode berjalan, perusahaan
            mencatat pendapatan sebesar{" "}
            <strong
              className="
                font-semibold
                text-[var(--fg)]
              "
            >
              {formatRupiah(summary.pendapatan)}
            </strong>{" "}
            dengan total beban{" "}
            <strong
              className="
                font-semibold
                text-[var(--fg)]
              "
            >
              {formatRupiah(summary.beban)}
            </strong>
            , sehingga menghasilkan laba bersih{" "}
            <strong
              className="
                font-semibold
                text-[var(--success)]
              "
            >
              {formatRupiah(summary.laba)}
            </strong>
            . Saldo kas akhir periode tercatat sebesar{" "}
            <strong
              className="
                font-semibold
                text-[var(--primary)]
              "
            >
              {formatRupiah(summary.kas)}
            </strong>
            .
          </p>
        </div>

        {/* =================================================
            QUICK SUMMARY
        ================================================= */}

        <div
          className="
            grid
            grid-cols-2
            gap-3
            sm:grid-cols-4
          "
        >
          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-3
            "
          >
            <p
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Pendapatan
            </p>

            <p
              className="
                mt-1
                text-xs
                font-bold
                text-[var(--fg)]
              "
            >
              {formatRupiah(summary.pendapatan)}
            </p>
          </div>

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-3
            "
          >
            <p
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Beban
            </p>

            <p
              className="
                mt-1
                text-xs
                font-bold
                text-[var(--danger)]
              "
            >
              {formatRupiah(summary.beban)}
            </p>
          </div>

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-3
            "
          >
            <p
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Laba Bersih
            </p>

            <p
              className={`
                mt-1
                text-xs
                font-bold
                ${
                  summary.laba >= 0
                    ? "text-[var(--success)]"
                    : "text-[var(--danger)]"
                }
              `}
            >
              {formatRupiah(summary.laba)}
            </p>
          </div>

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-3
            "
          >
            <p
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Saldo Kas
            </p>

            <p
              className="
                mt-1
                text-xs
                font-bold
                text-[var(--primary)]
              "
            >
              {formatRupiah(summary.kas)}
            </p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}