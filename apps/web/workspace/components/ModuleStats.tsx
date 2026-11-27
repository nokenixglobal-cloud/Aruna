//==============================================
// apps/web/workspace/components/ModuleStats.tsx
//==============================================

"use client";

import {useEffect, useMemo, useState} from "react";
import {BarChart3, CircleDollarSign, Clock3, RefreshCw, ShoppingBag} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useDashboard } from "@/app/dashboard/_core";
import StatCard from "@/components/ui/cards/StatCard";
import EmptyState from "@/components/ui/common/EmptyState";
import RevenueChart from "@/components/ui/charts/RevenueChart";
import ProfitMarginChart from "@/components/financial/ProfitMarginChart";
import ReceivableOverview from "@/components/financial/ReceivableOverview";
import MarketplaceOrderStatusDonut from "./MarketplaceOrderStatusDonut";
import CombinedTransactionSummary from "./CombinedTransactionSummary";
import {loadDashboardSummary} from "../services/workspace.service";

import type {
  DashboardProfit,
  DashboardReceivable,
  DashboardRevenueTrend,
  DashboardMarketplaceSummary,
} from "../services/workspace.service";

import type {WorkspaceStat} from "../types/workspace.types";

/* =====================================================
   ICON MAP
===================================================== */

const STAT_ICONS = {BarChart3} as const;

/* =====================================================
   FORMATTERS
===================================================== */

function formatCurrency(
  value: number | string,
) {
  return new Intl.NumberFormat(
    "id-ID",
    {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    },
  ).format(Number(value) || 0);
}

function formatNumber(
  value: number | string,
) {
  return new Intl.NumberFormat(
    "id-ID",
  ).format(Number(value) || 0);
}

/* =====================================================
   KPI
===================================================== */

function renderStatValue(
  stat: WorkspaceStat,
) {
  if (stat.currency) {
    return formatCurrency(
      stat.value,
    );
  }

  if (
    typeof stat.value === "number"
  ) {
    return formatNumber(
      stat.value,
    );
  }

  return stat.value;
}

function resolveIcon(
  icon?: string,
) {
  if (
    icon &&
    icon in STAT_ICONS
  ) {
    return STAT_ICONS[
      icon as keyof typeof STAT_ICONS
    ];
  }

  return BarChart3;
}

/* =====================================================
   SKELETON
===================================================== */

function StatSkeleton() {
  return (
    <div
      className="
        relative
        overflow-hidden
        rounded-[24px]
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        p-6
        shadow-sm
      "
    >
      <div className="animate-pulse">
        <div
          className="
            h-3
            w-24
            rounded-full
            bg-[var(--surface-soft)]
          "
        />

        <div
          className="
            mt-4
            h-9
            w-36
            rounded-xl
            bg-[var(--surface-soft)]
          "
        />

        <div
          className="
            mt-6
            h-1
            rounded-full
            bg-[var(--surface-soft)]
          "
        />
      </div>
    </div>
  );
}

function ChartSkeleton() {
  const heights = [
    42,
    68,
    50,
    82,
    58,
    74,
    48,
  ];

  return (
    <div
      className="
        relative
        overflow-hidden
        rounded-[28px]
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        p-6
        shadow-sm
      "
    >
      <div className="animate-pulse">
        <div
          className="
            h-5
            w-40
            rounded
            bg-[var(--surface-soft)]
          "
        />

        <div
          className="
            mt-2
            h-3
            w-64
            rounded
            bg-[var(--surface-soft)]
          "
        />

        <div
          className="
            mt-8
            flex
            h-56
            items-end
            gap-3
          "
        >
          {heights.map(
            (height, index) => (
              <div
                key={index}
                className="
                  flex
                  h-full
                  flex-1
                  items-end
                "
              >
                <div
                  className="
                    w-full
                    rounded-t-xl
                    bg-[var(--surface-soft)]
                  "
                  style={{
                    height:
                      `${height}%`,
                  }}
                />
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

/* =====================================================
   ERROR
===================================================== */

function StatsError({
  onRetry,
  message,
}: {
  onRetry: () => void;
  message?: string | null;
}) {
  return (
    <div
      className="
        flex
        flex-col
        items-start
        justify-between
        gap-4
        rounded-[24px]
        border
        border-[color-mix(in_srgb,var(--danger)_20%,transparent)]
        bg-[color-mix(in_srgb,var(--danger)_6%,transparent)]
        px-5
        py-4
        sm:flex-row
        sm:items-center
      "
    >
      <div>
        <div
          className="
            text-sm
            font-bold
            text-[var(--danger)]
          "
        >
          Data dashboard belum dapat dimuat
        </div>

        <div
          className="
            mt-1
            text-xs
            text-[var(--text-soft)]
          "
        >
          {message || "Silakan coba muat ulang data."}
        </div>
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="
          inline-flex
          h-9
          shrink-0
          items-center
          gap-2
          rounded-xl
          bg-[var(--danger)]
          px-4
          text-xs
          font-bold
          text-white
          transition
          hover:opacity-90
          active:scale-95
        "
      >
        <RefreshCw size={14} />
        Muat ulang
      </button>
    </div>
  );
}

/* =====================================================
   MODULE STATS
===================================================== */

export default function ModuleStats() {
  const pathname =
    usePathname();

  const {
    loading: contextLoading,
  } = useDashboard();

  const contextUuid =
    useMemo(() => {
      const match =
        pathname.match(
          /^\/dashboard\/([^/]+)/,
        );

      const value =
        match?.[1] ?? "";

      return value === "master" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
        ? ""
        : value;
    }, [pathname]);

  const [stats, setStats] =
    useState<WorkspaceStat[]>([]);

  const [
    revenueTrend,
    setRevenueTrend,
  ] = useState<
    DashboardRevenueTrend[]
  >([]);

  const [
    receivable,
    setReceivable,
  ] = useState<DashboardReceivable>({
    totalReceivable: 0,
    totalDp: 0,
    totalPaid: 0,
    outstanding: 0,
    transactionCount: 0,
    partialCount: 0,
  });

  const [
    profit,
    setProfit,
  ] = useState<DashboardProfit>({
    revenue: 0,
    costOfGoodsSold: 0,
    grossProfit: 0,
    grossMargin: 0,
    transactionCount: 0,
  });

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const [capabilities, setCapabilities] = useState({ sales: false, marketplace: false });

  const [marketplace, setMarketplace] =
    useState<DashboardMarketplaceSummary>({
      orderCount: 0,
      todayOrderCount: 0,
      paidOrderCount: 0,
      pendingPaymentCount: 0,
      cancelledOrderCount: 0,
      otherOrderCount: 0,
      paidOrderTotal: 0,
      revenueTrend: [],
    });

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (contextLoading) {
        setLoading(true);
        setError(null);
        return;
      }

      if (!contextUuid) {
        if (!mounted) {
          return;
        }

        setStats([]);
        setRevenueTrend([]);

        setReceivable({
          totalReceivable: 0,
          totalDp: 0,
          totalPaid: 0,
          outstanding: 0,
          transactionCount: 0,
          partialCount: 0,
        });

        setProfit({
          revenue: 0,
          costOfGoodsSold: 0,
          grossProfit: 0,
          grossMargin: 0,
          transactionCount: 0,
        });
        setMarketplace({
          orderCount: 0,
          todayOrderCount: 0,
          paidOrderCount: 0,
          pendingPaymentCount: 0,
          cancelledOrderCount: 0,
          otherOrderCount: 0,
          paidOrderTotal: 0,
          revenueTrend: [],
        });
        setCapabilities({ sales: false, marketplace: false });

        setLoading(false);
        setError(null);

        return;
      }

      setLoading(true);
      setError(null);

      try {
        const result =
          await loadDashboardSummary(
            contextUuid,
          );

        if (!mounted) {
          return;
        }

        setStats(
          Array.isArray(result.stats)
            ? result.stats
            : [],
        );

        setRevenueTrend(
          Array.isArray(
            result.revenueTrend,
          )
            ? result.revenueTrend
            : [],
        );

        setReceivable(
          result.receivable,
        );

        setProfit(
          result.profit,
        );
        setMarketplace(result.marketplace);
        setCapabilities(result.context.capabilities ?? { sales: false, marketplace: false });
      } catch (loadError) {
        if (!mounted) {
          return;
        }

        const responseData = (loadError as {
          response?: { data?: { message?: string | string[] } };
        })?.response?.data;
        const apiMessage = Array.isArray(responseData?.message)
          ? responseData.message.join(", ")
          : responseData?.message;

        setStats([]);
        setRevenueTrend([]);

        setReceivable({
          totalReceivable: 0,
          totalDp: 0,
          totalPaid: 0,
          outstanding: 0,
          transactionCount: 0,
          partialCount: 0,
        });

        setProfit({
          revenue: 0,
          costOfGoodsSold: 0,
          grossProfit: 0,
          grossMargin: 0,
          transactionCount: 0,
        });
        setMarketplace({
          orderCount: 0,
          todayOrderCount: 0,
          paidOrderCount: 0,
          pendingPaymentCount: 0,
          cancelledOrderCount: 0,
          otherOrderCount: 0,
          paidOrderTotal: 0,
          revenueTrend: [],
        });
        setCapabilities({ sales: false, marketplace: false });

        setError(
          apiMessage || (loadError instanceof Error
            ? loadError.message
            : "Terjadi kesalahan saat mengambil ringkasan dashboard."),
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, [contextUuid, contextLoading, retryKey]);

  return (
    <section className="space-y-7">
      {/* =================================================
          CONTENT
      ================================================= */}

      {error ? (
        <StatsError
          message={error}
          onRetry={() => setRetryKey((current) => current + 1)}
        />
      ) : loading ? (
        <>
          <div
            className="
              grid
              grid-cols-1
              gap-4
              sm:grid-cols-2
              xl:grid-cols-4
            "
          >
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
          </div>

          <ChartSkeleton />
        </>
      ) : capabilities.sales || capabilities.marketplace ? (
        <>
          {capabilities.sales && capabilities.marketplace && <CombinedTransactionSummary
            offlineCount={stats.find((stat) => stat.id === "total_transactions")?.value ?? 0}
            onlineCount={marketplace.orderCount}
            offlineAmount={stats.find((stat) => stat.id === "total_sales")?.value ?? 0}
            onlineAmount={marketplace.paidOrderTotal}
          />}

          {/* =================================================
              OFFLINE KPI
          ================================================= */}

          {capabilities.sales && <>
          <div className="space-y-3">
            <div>
              <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[var(--text-soft)]">Offline · Dashboard</span>
              <h3 className="mt-2 text-xl font-black tracking-tight text-[var(--fg)]">Data Transaksi Offline</h3>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Transaksi kasir dan penjualan internal.</p>
            </div>
          <div
            className="
              grid
              grid-cols-1
              gap-4
              sm:grid-cols-2
              xl:grid-cols-4
            "
          >
            {stats
              .slice(0, 4)
              .map((stat) => (
                <StatCard
                  key={stat.id}
                  title={stat.label}
                  value={renderStatValue(stat)}
                  icon={resolveIcon(stat.icon)}
                  variant="neutral"
                  size="lg"
                  className="
                    h-full
                    transition-transform
                    duration-300
                    hover:-translate-y-0.5
                  "
                />
              ))}
          </div>
          </div>

          {/* =================================================
              REVENUE INTELLIGENCE
          ================================================= */}

          <div
            className="
              relative
              overflow-hidden
              rounded-[30px]
            "
          >
            <div
              className="
                pointer-events-none
                absolute
                -right-24
                -top-24
                h-64
                w-64
                rounded-full
                bg-[color-mix(in_srgb,var(--primary)_10%,transparent)]
                blur-3xl
              "
            />

            <RevenueChart
              data={revenueTrend.map(
                (item) => ({
                  label:
                    item.label,
                  value:
                    item.value,
                }),
              )}
              title="Tren Penjualan Offline"
              description="Penjualan offline dari transaksi kasir selama 7 hari terakhir."
              loading={false}
              currency
              unitLabel="Hari"
            />
          </div>

          {/* =================================================
              FINANCIAL INTELLIGENCE
          ================================================= */}

          <div
            className="
              grid
              grid-cols-1
              gap-6
              xl:grid-cols-2
            "
          >
            <ProfitMarginChart
              data={profit}
              description="Profit dan margin dari transaksi penjualan offline."
            />

            <ReceivableOverview
              data={receivable}
              description="Piutang dan pembayaran DP dari transaksi penjualan offline."
            />
          </div>
          </>}

          {/* =================================================
              ONLINE MARKETPLACE
          ================================================= */}

          {capabilities.marketplace && <section aria-label="Data transaksi online marketplace" className="space-y-5 border-t border-[var(--border-soft)] pt-7">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="inline-flex rounded-full border border-[color-mix(in_srgb,var(--primary)_20%,transparent)] bg-[var(--brand-primary-soft)] px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[var(--primary)]">Online · Marketplace</div>
                <h3 className="mt-2 text-xl font-black tracking-tight text-[var(--fg)]">Data Transaksi Online</h3>
                <p className="mt-1 text-sm font-semibold text-[var(--fg)]">Penjualan Marketplace</p>
                <p className="mt-1 text-sm text-[var(--text-soft)]">Ringkasan pesanan, pembayaran, dan status pembeli Marketplace.</p>
              </div>
              <Link href={`/dashboard/${contextUuid}/pesanan-marketplace`} className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 py-2 text-xs font-bold text-[var(--primary)] transition hover:border-[var(--primary)]/40 hover:bg-[var(--brand-primary-soft)]">
                Lihat semua pesanan <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
              <StatCard title="Semua Pesanan" value={formatNumber(marketplace.orderCount)} icon={ShoppingBag} variant="neutral" size="md" />
              <StatCard title="Pesanan Hari Ini" value={formatNumber(marketplace.todayOrderCount)} icon={BarChart3} variant="info" size="md" />
              <StatCard title="Pesanan Dibayar" value={formatNumber(marketplace.paidOrderCount)} icon={CircleDollarSign} variant="success" size="md" />
              <StatCard title="Total Pembayaran" value={formatCurrency(marketplace.paidOrderTotal)} icon={CircleDollarSign} variant="neutral" size="md" />
              <StatCard title="Menunggu Pembayaran" value={formatNumber(marketplace.pendingPaymentCount)} icon={Clock3} variant="warning" size="md" />
              <StatCard title="Dibatalkan / Ditolak" value={formatNumber(marketplace.cancelledOrderCount)} icon={RefreshCw} variant="danger" size="md" />
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <RevenueChart
                data={marketplace.revenueTrend.map(({ label, value }) => ({ label, value }))}
                title="Nilai Pesanan Dibayar"
                description="7 hari terakhir berdasarkan tanggal order; hanya pesanan PAID, termasuk ongkir."
                currency
                unitLabel="Hari"
              />
              <MarketplaceOrderStatusDonut summary={marketplace} />
            </div>
          </section>}
        </>
      ) : (
        <EmptyState
          title="Belum ada data bisnis"
          description="Ringkasan transaksi hanya tampil untuk modul yang diizinkan pada workspace ini."
          icon={
            <BarChart3
              size={48}
              strokeWidth={1.5}
            />
          }
          variant="dashed"
        />
      )}
    </section>
  );
}
