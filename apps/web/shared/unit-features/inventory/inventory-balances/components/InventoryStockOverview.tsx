//===================================================================
// apps\web\shared\unit-features\inventory\inventory-balances\components\InventoryStockOverview.tsx
//===================================================================

"use client";

import {
  AlertTriangle,
  PackageSearch,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import EmptyState from "@/components/ui/common/EmptyState";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StatusPill from "@/components/ui/common/StatusPill";

import type {
  InventoryCriticalItem,
} from "../types/inventory.types";

interface InventoryStockOverviewProps {
  criticalItems: InventoryCriticalItem[];
}

export default function InventoryStockOverview({
  criticalItems,
}: InventoryStockOverviewProps) {
  return (
    <GlassCard
      className="
        overflow-hidden
        rounded-3xl
        p-0
      "
    >
      {/* ==========================================================
          HEADER
      ========================================================== */}

      <div
        className="
          flex
          items-center
          justify-between
          gap-4
          border-b
          border-[var(--border-soft)]
          px-6
          py-5
        "
      >
        <div className="flex min-w-0 items-start gap-3">
          <IconWrapper
            icon={AlertTriangle}
            variant="danger"
            size={17}
          />

          <SectionTitle
            title="Stok Kritis"
            subtitle="Item yang perlu segera direstock."
          />
        </div>

        <StatusPill
          status="danger"
          size="xs"
          variant="soft"
          label={`${criticalItems.length} item`}
        />
      </div>

      {/* ==========================================================
          CONTENT
      ========================================================== */}

      <div className="p-5">
        {criticalItems.length === 0 ? (
          <EmptyState
            title="Inventory Aman"
            description="Tidak ada stok kritis saat ini."
          />
        ) : (
          <div className="space-y-3">
            {criticalItems.map((item) => (
              <div
                key={`${item.id}-${item.variantId || "product"}`}
                className="
                  group
                  flex
                  items-center
                  gap-3
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  p-3
                  transition-all
                  duration-200
                  hover:border-red-200
                  hover:bg-red-50/30
                  hover:shadow-sm
                "
              >
                <IconWrapper
                  icon={PackageSearch}
                  variant="danger"
                  size={16}
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--fg)]">
                    {item.name}
                  </p>

                  <p className="mt-0.5 truncate text-xs text-[var(--text-soft)]">
                    {item.warehouseName
                      ? item.warehouseName
                      : "Semua gudang"}{" "}
                    · Batas minimum {item.minStock}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <p className="text-lg font-bold leading-none text-[var(--danger)]">
                    {item.stock}
                  </p>

                  <StatusPill
                    status="danger"
                    size="xs"
                    variant="soft"
                    label="Kritis"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </GlassCard>
  );
}