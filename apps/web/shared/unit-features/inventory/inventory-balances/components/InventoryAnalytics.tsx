//===================================================================
// apps\web\shared\unit-features\inventory\inventory-balances\components\InventoryAnalytics.tsx
//===================================================================

"use client";

import {
  BarChart3,
  TrendingUp,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StatusPill from "@/components/ui/common/StatusPill";
import LineChartSoft from "@/components/ui/charts/LineChartSoft";
import BarChartUsage from "@/components/ui/charts/BarChartUsage";

import {
  formatNumber,
  getRangeLabel,
} from "../utils/inventory.helpers";

import type {
  InventoryMovementPoint,
  InventoryRange,
  InventoryTopProduct,
} from "../types/inventory.types";

interface InventoryAnalyticsProps {
  range: InventoryRange;
  movement: InventoryMovementPoint[];
  topProducts: InventoryTopProduct[];
}

export default function InventoryAnalytics({
  range,
  movement,
  topProducts,
}: InventoryAnalyticsProps) {
  const totalIn = movement.reduce(
    (sum, item) => sum + Number(item.stockIn || 0),
    0
  );

  const totalOut = movement.reduce(
    (sum, item) => sum + Number(item.stockOut || 0),
    0
  );

  const chartData = movement.map((item) => ({
    label: item.label,
    stockIn: item.stockIn,
    stockOut: item.stockOut,
  }));

  const productChartData = topProducts.map((item) => ({
    label: item.name,
    value: item.movement,
  }));

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      {/* ==========================================================
          MOVEMENT
      ========================================================== */}

      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
          p-0
        "
      >
        <div
          className="
            border-b
            border-[var(--border-soft)]
            px-6
            py-5
          "
        >
          <div className="flex items-start gap-3">
            <IconWrapper
              icon={BarChart3}
              variant="primary"
              size={17}
            />

            <SectionTitle
              title="Pergerakan Stok"
              subtitle="Trend barang masuk dan keluar."
            />
          </div>
        </div>

        <div className="p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[var(--text-soft)]">
                Periode
              </p>

              <p className="mt-0.5 text-sm font-semibold text-[var(--fg)]">
                {getRangeLabel(range)}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <StatusPill
                status="success"
                size="xs"
                variant="soft"
                label={`+${formatNumber(totalIn)} masuk`}
              />

              <StatusPill
                status="warning"
                size="xs"
                variant="soft"
                label={`-${formatNumber(totalOut)} keluar`}
              />
            </div>
          </div>

          {chartData.length === 0 ? (
            <div className="flex min-h-[220px] items-center justify-center">
              <p className="text-xs text-[var(--text-soft)]">
                Belum ada data pergerakan stok.
              </p>
            </div>
          ) : (
            <LineChartSoft />
          )}
        </div>
      </GlassCard>

      {/* ==========================================================
          TOP PRODUCTS
      ========================================================== */}

      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
          p-0
        "
      >
        <div
          className="
            border-b
            border-[var(--border-soft)]
            px-6
            py-5
          "
        >
          <div className="flex items-start gap-3">
            <IconWrapper
              icon={TrendingUp}
              variant="success"
              size={17}
            />

            <SectionTitle
              title="Top Produk"
              subtitle="Produk dengan pergerakan inventory tertinggi."
            />
          </div>
        </div>

        <div className="p-5 md:p-6">
          {productChartData.length === 0 ? (
            <div className="flex min-h-[220px] items-center justify-center">
              <p className="text-xs text-[var(--text-soft)]">
                Belum ada data produk.
              </p>
            </div>
          ) : (
            <BarChartUsage
              data={productChartData}
            />
          )}
        </div>
      </GlassCard>
    </div>
  );
}

