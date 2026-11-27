//===================================================================
// apps\web\shared\unit-features\inventory\stock-out\components\StockOutFilters.tsx
//===================================================================

"use client";

import {
  Filter,
  RotateCcw,
  Search,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import type {
  StockOutRange,
  StockOutWarehouse,
} from "../types/stock-out.types";

interface StockOutFiltersProps {
  search: string; onSearchChange: (value: string) => void;
  range: StockOutRange; onRangeChange: (value: StockOutRange) => void;
  warehouseId: string; onWarehouseChange: (value: string) => void;
  reason: string; onReasonChange: (value: string) => void;
  warehouses: StockOutWarehouse[];
  onReset: () => void; loadingWarehouses?: boolean;
}

export default function StockOutFilters({
  search,
  onSearchChange,
  range,
  onRangeChange,
  warehouseId,
  onWarehouseChange,
  reason,
  onReasonChange,
  warehouses,
  onReset,
  loadingWarehouses = false,
}: StockOutFiltersProps) {
  return (
    <GlassCard
      className="
        overflow-hidden
        rounded-3xl
        p-4
        md:p-5
      "
    >
      <ActionBar layout="custom">
        <div className="flex w-full flex-col gap-4">
          <div className="flex items-center gap-2">
            <div
              className="
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                text-[var(--brand-primary)]
              "
            >
              <Filter size={16} />
            </div>

            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">
                Filter Stock Out
              </p>

              <p className="text-xs text-[var(--text-soft)]">
                Saring transaksi berdasarkan periode,
                gudang, sumber, atau pencarian.
              </p>
            </div>
          </div>

          <div
            className="
              grid
              w-full
              gap-3
              sm:grid-cols-2
              lg:grid-cols-[minmax(220px,1.6fr)_150px_minmax(180px,1fr)_160px_auto]
            "
          >
            <SearchInput
              value={search}
              onChange={onSearchChange}
              placeholder="Cari referensi atau produk..."
              icon={Search}
            />

            <SearchableSelect
              value={range}
              onChange={(value) => {
                const next = String(value);

                if (
                  next === "7d" ||
                  next === "30d" ||
                  next === "90d"
                ) {
                  onRangeChange(next);
                }
              }}
              options={[
                {
                  label: "7 Hari",
                  value: "7d",
                },
                {
                  label: "30 Hari",
                  value: "30d",
                },
                {
                  label: "90 Hari",
                  value: "90d",
                },
              ]}
              placeholder="Periode"
            />

            <SearchableSelect
              value={warehouseId}
              onChange={(value) =>
                onWarehouseChange(
                  String(value)
                )
              }
              options={[
                {
                  label: "Semua Gudang",
                  value: "",
                },
                ...warehouses.map(
                  (warehouse) => ({
                    label:
                      warehouse.name,
                    value:
                      warehouse.id,
                  })
                ),
              ]}
              placeholder={
                loadingWarehouses
                  ? "Memuat gudang..."
                  : "Semua Gudang"
              }
            />

            <SearchableSelect
              value={reason}
              onChange={(value) =>
                onReasonChange(
                  String(value)
                )
              }
              options={[
                {
                  label: "Semua Sumber",
                  value: "",
                },
                {
                  label: "Penjualan",
                  value: "sale",
                },
                {
                  label: "Transfer",
                  value: "transfer",
                },
                {
                  label: "Retur",
                  value: "return",
                },
                {
                  label: "Penyesuaian",
                  value: "adjustment",
                },
                {
                  label: "Barang Rusak",
                  value: "damage",
                },
              ]}
              placeholder="Semua Sumber"
            />

            <ActionButton
              variant="outline"
              icon={
                <RotateCcw size={16} />
              }
              onClick={onReset}
            >
              Reset
            </ActionButton>
          </div>
        </div>
      </ActionBar>
    </GlassCard>
  );
}

