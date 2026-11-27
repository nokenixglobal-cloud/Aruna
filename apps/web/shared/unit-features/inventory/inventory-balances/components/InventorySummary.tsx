//===================================================================
// apps\web\shared\unit-features\inventory\inventory-balances\components\InventorySummary.tsx
//===================================================================

"use client";

import {
  AlertTriangle,
  Boxes,
  TrendingDown,
  TrendingUp,
  Warehouse,
} from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";

import {
  formatNumber,
  formatRupiah,
  getMovementLabel,
} from "../utils/inventory.helpers";

import type {
  InventorySummary as InventorySummaryData,
} from "../types/inventory.types";

interface InventorySummaryProps {
  summary: InventorySummaryData;
}

export default function InventorySummary({
  summary,
}: InventorySummaryProps) {
  const movementLabel = getMovementLabel(summary);
  const stockInIsGreaterOrEqual =
    summary.stockIn >= summary.stockOut;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <SummaryCard
        icon={<Boxes size={22} />}
        title="Total Produk"
        value={formatNumber(summary.totalProduct)}
        description="Produk terdaftar"
        tone="info"
        variant="glass"
      />

      <SummaryCard
        icon={<Boxes size={22} />}
        title="Total Varian"
        value={formatNumber(summary.totalVariant)}
        description="Varian produk"
        tone="neutral"
        variant="glass"
      />

      <SummaryCard
        icon={<AlertTriangle size={22} />}
        title="Stok Kritis"
        value={formatNumber(summary.lowStock)}
        description={
          summary.lowStock > 0
            ? "Perlu segera diperiksa"
            : "Tidak ada stok kritis"
        }
        tone={summary.lowStock > 0 ? "warning" : "success"}
        variant="glass"
      />

      <SummaryCard
        icon={
          stockInIsGreaterOrEqual
            ? <TrendingUp size={22} />
            : <TrendingDown size={22} />
        }
        title="Pergerakan"
        value={movementLabel}
        description={
          stockInIsGreaterOrEqual
            ? "Stok masuk seimbang atau lebih tinggi"
            : "Stok keluar lebih tinggi"
        }
        tone={stockInIsGreaterOrEqual ? "success" : "warning"}
        variant="glass"
      />

      <SummaryCard
        icon={<Warehouse size={22} />}
        title="Nilai Inventory"
        value={formatRupiah(summary.inventoryValue)}
        description="Nilai persediaan saat ini"
        tone="neutral"
        variant="glass"
      />
    </div>
  );
}