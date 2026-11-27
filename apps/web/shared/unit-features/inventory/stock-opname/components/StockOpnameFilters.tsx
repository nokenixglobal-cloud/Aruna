//=================================================================================
// apps/web/shared/unit-features/inventory/stock-opname/components/StockOpnameFilters.tsx
//=================================================================================

"use client";

import React from "react";
import { RotateCcw, Search } from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";

import type {
  StockOpnameRange,
  StockOpnameWarehouse,
} from "../types/stock-opname.types";

type StockOpnameFiltersProps = {
  range: StockOpnameRange;
  warehouseId: string;
  status: string;
  search: string;

  warehouses: StockOpnameWarehouse[];
  loadingWarehouses?: boolean;

  onRangeChange: (
    value: StockOpnameRange,
  ) => void;

  onWarehouseChange: (
    value: string,
  ) => void;

  onStatusChange: (
    value: string,
  ) => void;

  onSearchChange: (
    value: string,
  ) => void;

  onReset: () => void;
};

const rangeOptions = [
  {
    value: "7d",
    label: "7 Hari",
  },
  {
    value: "30d",
    label: "30 Hari",
  },
  {
    value: "90d",
    label: "90 Hari",
  },
];

const statusOptions = [
  {
    value: "",
    label: "Semua Status",
  },
  {
    value: "draft",
    label: "Draft",
  },
  {
    value: "finalized",
    label: "Finalized",
  },
];

export default function StockOpnameFilters({
  range,
  warehouseId,
  status,
  search,
  warehouses,
  loadingWarehouses,
  onRangeChange,
  onWarehouseChange,
  onStatusChange,
  onSearchChange,
  onReset,
}: StockOpnameFiltersProps) {
  const warehouseOptions = [
    {
      value: "",
      label: loadingWarehouses
        ? "Memuat warehouse..."
        : "Semua Warehouse",
    },
    ...warehouses.map(
      (warehouse) => ({
        value: warehouse.id,
        label: warehouse.name,
      }),
    ),
  ];

  return (
    <GlassCard className="mb-4">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SearchableSelect
            label="Periode"
            value={range}
            options={rangeOptions}
            onChange={(value) =>
              onRangeChange(
                value as StockOpnameRange,
              )
            }
          />

          <SearchableSelect
            label="Warehouse"
            value={warehouseId}
            options={warehouseOptions}
            onChange={(value) =>
              onWarehouseChange(
                String(value),
              )
            }
          />

          <SearchableSelect
            label="Status"
            value={status}
            options={statusOptions}
            onChange={(value) =>
              onStatusChange(
                String(value),
              )
            }
          />

          <div>
            <div className="mb-1.5 text-sm font-medium text-white">
              Cari
            </div>

            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
              />

              <div className="pl-8">
                <TextInput
                  value={search}
                  placeholder="Cari stock opname..."
                  onChange={onSearchChange}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <RotateCcw
              size={16}
            />
            Reset Filter
          </button>
        </div>
      </div>
    </GlassCard>
  );
}