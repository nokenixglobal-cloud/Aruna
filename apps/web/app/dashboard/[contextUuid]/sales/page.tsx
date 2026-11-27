//=================================================
// apps\web\app\dashboard\[unitUuid]\sales\page.tsx
//=================================================

"use client";

import { useParams } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  ClipboardList,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import StatusPill from "@/components/ui/common/StatusPill";

export default function PenjualanPage() {
  const params = useParams<{ unitUuid: string }>();
  const unitUuid = params?.unitUuid;

  if (!unitUuid) return null;

  const ROOT = `/dashboard/${unitUuid}/sales`;

  /* ================= QUICK MENU ================= */

  const menu = [
    {
      label: "Customer",
      href: `${ROOT}/customer`,
      icon: Users,
      description: "Kelola pelanggan",
    },
    {
      label: "Order",
      href: `${ROOT}/order`,
      icon: ClipboardList,
      description: "Kelola pesanan",
    },
    {
      label: "Invoice",
      href: `${ROOT}/invoice`,
      icon: Receipt,
      description: "Kelola tagihan",
    },
    {
      label: "Pembayaran",
      href: `${ROOT}/pembayaran`,
      icon: Wallet,
      description: "Kelola pembayaran",
    },
  ];

  /* ================= SUMMARY ================= */

  const summary = [
    {
      icon: TrendingUp,
      label: "Omzet Bulan Ini",
      value: "Rp 486 Jt",
    },
    {
      icon: Users,
      label: "Customer Aktif",
      value: "38",
    },
    {
      icon: ClipboardList,
      label: "Order Aktif",
      value: "14",
    },
    {
      icon: Wallet,
      label: "Piutang",
      value: "Rp 72 Jt",
    },
  ];

  /* ================= KPI ================= */

  const stats = [
    {
      name: "Target Bulanan",
      value: 78,
      description: "Pencapaian target omzet",
    },
    {
      name: "Invoice Tertagih",
      value: 84,
      description: "Invoice sudah tertagih",
    },
    {
      name: "Retensi Customer",
      value: 91,
      description: "Customer kembali bertransaksi",
    },
    {
      name: "Margin Penjualan",
      value: 73,
      description: "Rata-rata margin penjualan",
    },
  ];

  /* ================= INSIGHTS ================= */

  const alerts = [
    {
      text: "3 invoice jatuh tempo minggu ini",
      type: "warning",
    },
    {
      text: "Customer baru masuk hari ini",
      type: "info",
    },
    {
      text: "Order panen batch BR-24 siap kirim",
      type: "warning",
    },
    {
      text: "Penjualan naik 12% dibanding minggu lalu",
      type: "success",
    },
  ];

  return (
    <div className="space-y-6 px-2 pb-24">
      {/* ============================================================
          HEADER
      ============================================================ */}

      <PageHeader
        title="Dashboard Penjualan"
        subtitle="Kelola customer, order, invoice, pembayaran, dan omzet"
        icon={<ShoppingBag size={24} />}
        gradient
        className="mt-3"
      />

      {/* ============================================================
          SUMMARY CARDS
      ============================================================ */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map((item) => (
          <SummaryCard
            key={item.label}
            icon={item.icon}
            label={item.label}
            value={item.value}
          />
        ))}
      </div>

      {/* ============================================================
          QUICK ACTION
      ============================================================ */}

      <GlassCard className="overflow-hidden rounded-3xl p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--fg)]">
              Akses Cepat Penjualan
            </h3>

            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
              Akses modul utama untuk aktivitas operasional penjualan.
            </p>
          </div>

          <div
            className="
              hidden
              items-center
              gap-1.5
              rounded-full
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-3
              py-1.5
              text-[11px]
              font-medium
              text-[var(--text-soft)]
              sm:flex
            "
          >
            <Activity size={13} />
            Sales Workspace
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {menu.map((item, index) => (
            <div
              key={item.href}
              className="
                group
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-1
                transition-all
                duration-200
                hover:-translate-y-0.5
                hover:border-[var(--brand-primary-soft)]
                hover:shadow-sm
              "
            >
              <QuickAction
                href={item.href}
                icon={item.icon}
                label={item.label}
                variant={index === 0 ? "primary" : "secondary"}
              />

              <div className="px-3 pb-2 pt-0.5">
                <p className="text-[11px] text-[var(--text-soft)]">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* ============================================================
          MAIN CONTENT
      ============================================================ */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* ==========================================================
            KPI
        ========================================================== */}

        <GlassCard
          className="
            overflow-hidden
            rounded-3xl
            p-6
            xl:col-span-2
          "
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[var(--fg)]">
                Indikator Penjualan
              </h3>

              <p className="mt-1 text-xs text-[var(--text-soft)]">
                Ringkasan performa utama periode berjalan.
              </p>
            </div>

            <StatusPill label="Realtime" color="green" />
          </div>

          <div className="mt-7 space-y-6">
            {stats.map((item) => (
              <div key={item.name}>
                <div className="mb-2 flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--fg)]">
                      {item.name}
                    </p>

                    <p className="mt-0.5 text-[11px] text-[var(--text-soft)]">
                      {item.description}
                    </p>
                  </div>

                  <span className="shrink-0 text-sm font-semibold text-[var(--fg)]">
                    {item.value}%
                  </span>
                </div>

                <div
                  className="
                    h-2
                    overflow-hidden
                    rounded-full
                    bg-[var(--surface-soft)]
                  "
                >
                  <div
                    className="
                      h-full
                      rounded-full
                      bg-[var(--brand-primary)]
                      transition-all
                      duration-500
                    "
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* ==========================================================
            INSIGHTS
        ========================================================== */}

        <GlassCard
          className="
            overflow-hidden
            rounded-3xl
            p-6
          "
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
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
                  border-[var(--brand-primary-soft)]
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <Activity size={18} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--fg)]">
                  Insight Penjualan
                </h3>

                <p className="mt-1 text-xs text-[var(--text-soft)]">
                  Aktivitas dan kondisi terbaru.
                </p>
              </div>
            </div>

            <ArrowUpRight
              size={17}
              className="text-[var(--text-soft)]"
            />
          </div>

          <div className="mt-6 space-y-3">
            {alerts.map((item, index) => {
              const isSuccess = item.type === "success";
              const isInfo = item.type === "info";

              return (
                <div
                  key={`${item.text}-${index}`}
                  className="
                    flex
                    items-start
                    gap-3
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    p-4
                    transition-colors
                    hover:bg-[var(--surface)]
                  "
                >
                  <div
                    className={`
                      mt-0.5
                      flex
                      h-8
                      w-8
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      ${
                        isSuccess
                          ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                          : isInfo
                          ? "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                          : "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400"
                      }
                    `}
                  >
                    <AlertTriangle size={15} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-5 text-[var(--fg)]">
                      {item.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>

      {/* ============================================================
          SYSTEM CONNECTION
      ============================================================ */}

      <GlassCard
        className="
          relative
          overflow-hidden
          rounded-3xl
          p-6
          md:p-7
        "
      >
        <div
          className="
            pointer-events-none
            absolute
            -right-16
            -top-20
            h-40
            w-40
            rounded-full
            bg-[var(--brand-primary-soft)]
            opacity-40
            blur-3xl
          "
        />

        <div className="relative flex items-start gap-4">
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
              bg-[var(--surface-soft)]
              text-[var(--brand-primary)]
            "
          >
            <ShoppingBag size={18} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--fg)]">
              Integrasi Modul Penjualan
            </h3>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-[var(--text-soft)]">
              Semua transaksi penjualan terhubung dengan proses
              produksi, stok, laporan, pembayaran, dan perhitungan
              profit usaha.
            </p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}