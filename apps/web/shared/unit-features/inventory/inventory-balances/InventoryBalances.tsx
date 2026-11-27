//===================================================================
// apps\web\shared\unit-features\inventory\inventory-balances\InventoryBalances.tsx
//===================================================================

"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Boxes,
  FileBarChart,
  Loader2,
  RefreshCcw,
  TrendingDown,
  TrendingUp,
  Warehouse,
  Zap,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StatusPill from "@/components/ui/common/StatusPill";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import InventoryActivity from "./components/InventoryActivity";
import InventoryAnalytics from "./components/InventoryAnalytics";
import PageHeader from "@/components/ui/common/PageHeader";

import InventoryControls from "./components/InventoryControls";

import InventoryStockOverview from "./components/InventoryStockOverview";
import InventorySummary from "./components/InventorySummary";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import { useInventoryBalances } from "./hooks/useInventoryBalances";

import type {
  InventoryBalancesProps,
} from "./types/inventory.types";

export default function InventoryBalances({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint,
  onSuccess,
}: InventoryBalancesProps) {
  const params = useParams();
  const router = useRouter();

  const contextUuid =
    params?.contextUuid as string;

  const {
    summary,
    criticalItems,
    activities,
    movement,
    topProducts,
    intelligence,

    warehouses,

    range,
    setRange,

    warehouseId,
    setWarehouseId,

    loading,
    refreshing,
    error,

    refresh,
  } = useInventoryBalances({
    mode,
    tenantId,
    unitUuid,
    apiEndpoint,
    onSuccess,
  });

  if (
    (mode === "TENANT" && !tenantId) ||
    (mode === "UNIT" && !unitUuid)
  ) {
    return null;
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <GlassCard className="w-full max-w-md rounded-3xl p-8">
          <div className="flex flex-col items-center text-center">
            <div
              className="
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-2xl
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <Loader2
                size={25}
                className="animate-spin"
              />
            </div>

            <h3 className="mt-5 text-sm font-semibold text-[var(--fg)]">
              Memuat inventory
            </h3>

            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
              Menyiapkan data stok dan aktivitas inventory.
            </p>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <GlassCard className="w-full max-w-md rounded-3xl p-8">
          <div className="flex flex-col items-center text-center">
            <div
              className="
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-2xl
                bg-red-50
                text-red-500
                dark:bg-red-950/30
                dark:text-red-400
              "
            >
              <AlertTriangle size={25} />
            </div>

            <h3 className="mt-5 text-sm font-semibold text-[var(--fg)]">
              Inventory tidak dapat dimuat
            </h3>

            <p className="mt-2 text-xs leading-5 text-[var(--text-soft)]">
              {error}
            </p>

            <ActionButton
              className="mt-6"
              icon={<RefreshCcw size={16} />}
              onClick={() => refresh()}
            >
              Coba Lagi
            </ActionButton>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 px-2 pb-32 md:px-4">
      {/* ============================================================
          HEADER + FILTER
      ============================================================ */}
      <PageHeader
        title="Inventory Control Center"
        subtitle="Monitoring stok, pergerakan inventory, dan insight operasional."
        icon={<Boxes size={24} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={
              <RefreshCcw
                size={17}
                className={refreshing ? "animate-spin" : undefined}
              />
            }
            onClick={refresh}
            disabled={refreshing}
          >
            Refresh
          </ActionButton>
        }
      />

      {/* ============================================================
          KPI
      ============================================================ */}

<InventorySummary summary={summary} />

<InventoryControls
  contextUuid={contextUuid}
  range={range}
  onRangeChange={setRange}
  warehouseId={warehouseId}
  onWarehouseChange={setWarehouseId}
  warehouses={warehouses}
/>


      {/* ============================================================
          STOCK OVERVIEW
      ============================================================ */}

      <InventoryStockOverview
        criticalItems={criticalItems}
      />

      {/* ============================================================
          ANALYTICS
      ============================================================ */}

      <InventoryAnalytics
        range={range}
        movement={movement}
        topProducts={topProducts}
      />

      {/* ============================================================
          INVENTORY INTELLIGENCE
      ============================================================ */}

      <div>
        <div className="mb-4 flex items-start gap-3">
          <IconWrapper
            icon={Zap}
            variant="primary"
            size={17}
          />

          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--fg)]">
              Inventory Intelligence
            </h2>

            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
              Insight sederhana untuk membantu membaca pola
              inventory.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* FAST MOVING */}

          <GlassCard
            className="
              relative
              overflow-hidden
              rounded-3xl
              p-6
            "
          >
            <div
              className="
                pointer-events-none
                absolute
                -right-10
                -top-10
                h-32
                w-32
                rounded-full
                bg-emerald-100
                opacity-50
                blur-3xl
              "
            />

            <div className="relative">
              <div className="flex items-center gap-3">
                <IconWrapper
                  icon={TrendingUp}
                  variant="success"
                  size={18}
                />

                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-soft)]">
                    Fast Moving
                  </p>

                  <p className="mt-0.5 text-sm font-semibold text-[var(--fg)]">
                    Produk paling aktif
                  </p>
                </div>
              </div>

              {intelligence.fastMoving.length === 0 ? (
                <div className="mt-5">
                  <EmptyState
                    title="Belum ada data"
                    description="Data produk fast moving akan tampil di sini."
                  />
                </div>
              ) : (
                <div className="mt-5 flex flex-wrap gap-2">
                  {intelligence.fastMoving.map(
                    (item) => (
                      <StatusPill
                        key={item}
                        status="success"
                        size="sm"
                        variant="soft"
                        label={item}
                      />
                    )
                  )}
                </div>
              )}
            </div>
          </GlassCard>

          {/* SLOW MOVING */}

          <GlassCard
            className="
              relative
              overflow-hidden
              rounded-3xl
              p-6
            "
          >
            <div
              className="
                pointer-events-none
                absolute
                -right-10
                -top-10
                h-32
                w-32
                rounded-full
                bg-amber-100
                opacity-50
                blur-3xl
              "
            />

            <div className="relative">
              <div className="flex items-center gap-3">
                <IconWrapper
                  icon={TrendingDown}
                  variant="warning"
                  size={18}
                />

                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-soft)]">
                    Slow Moving
                  </p>

                  <p className="mt-0.5 text-sm font-semibold text-[var(--fg)]">
                    Produk dengan rotasi rendah
                  </p>
                </div>
              </div>

              {intelligence.slowMoving.length === 0 ? (
                <div className="mt-5">
                  <EmptyState
                    title="Belum ada data"
                    description="Data produk slow moving akan tampil di sini."
                  />
                </div>
              ) : (
                <div className="mt-5 flex flex-wrap gap-2">
                  {intelligence.slowMoving.map(
                    (item) => (
                      <StatusPill
                        key={item}
                        status="warning"
                        size="sm"
                        variant="soft"
                        label={item}
                      />
                    )
                  )}
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* ============================================================
          INVENTORY SNAPSHOT
      ============================================================ */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SummaryCard
          icon={Zap}
          label="Produk"
          value={summary.totalProduct}
        />

        <SummaryCard
          icon={Warehouse}
          label="Nilai Inventory"
          value={`Rp ${summary.inventoryValue.toLocaleString(
            "id-ID"
          )}`}
        />

        <SummaryCard
          icon={AlertTriangle}
          label="Stok Kritis"
          value={summary.lowStock}
        />
      </div>

      {/* ============================================================
          RECENT ACTIVITY
      ============================================================ */}

      {activities.length > 0 && (
        <InventoryActivity
          activities={activities}
        />
      )}

      {/* ============================================================
          REPORT CTA
      ============================================================ */}
      <StickyActionCard
        icon={
          <FileBarChart
            size={16}
            strokeWidth={1.8}
          />
        }
        title="Inventory Reporting"
        description="Buat laporan inventory untuk membantu evaluasi pergerakan stok, nilai persediaan, dan kondisi item kritis."
        action={
          <ActionButton
            variant="primary"
            icon={<FileBarChart size={17} />}
          >
            Generate Report
          </ActionButton>
        }
      />
    </div>
  );
}

