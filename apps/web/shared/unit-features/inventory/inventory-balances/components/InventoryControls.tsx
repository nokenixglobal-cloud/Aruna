//===================================================================
// apps\web\shared\unit-features\inventory\inventory-balances\components\InventoryControls.tsx
//===================================================================

"use client";

import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ClipboardCheck,
  FileUp,
  Filter,
  RefreshCcw,
  Zap,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import IconWrapper from "@/components/ui/common/IconWrapper";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import type {
  InventoryRange,
  InventoryWarehouse,
} from "../types/inventory.types";

interface InventoryControlsProps {
  contextUuid: string;

  range: InventoryRange;
  onRangeChange: (value: InventoryRange) => void;

  warehouseId: string;
  onWarehouseChange: (value: string) => void;

  warehouses: InventoryWarehouse[];
}

export default function InventoryControls({
  contextUuid,
  range,
  onRangeChange,
  warehouseId,
  onWarehouseChange,
  warehouses,
}: InventoryControlsProps) {
  const basePath =
    `/dashboard/${contextUuid}/persediaan/inventory`;

  const actions = [
    {
      label: "Stock In",
      href: `${basePath}/stock-in`,
      icon: ArrowDownToLine,
    },
    {
      label: "Stock Out",
      href: `${basePath}/stock-out`,
      icon: ArrowUpFromLine,
    },
    {
      label: "Adjustment",
      href: `${basePath}/stock-adjustment`,
      icon: RefreshCcw,
    },
    {
      label: "Opname",
      href: `${basePath}/stock-opname`,
      icon: ClipboardCheck,
    },
    {
      label: "Import",
      href: `${basePath}/stock-import`,
      icon: FileUp,
    },
  ];

  return (
    <GlassCard
      className="
        relative
        overflow-hidden
        rounded-3xl
        p-5
        md:p-6
      "
    >
      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -right-24
          -top-24
          h-64
          w-64
          rounded-full
          bg-[var(--brand-primary-soft)]
          opacity-40
          blur-3xl
        "
      />

      <div className="relative space-y-5">
        {/* QUICK ACTIONS */}

        <section>
          <div className="mb-4 flex items-start gap-3">
            <IconWrapper
              icon={Zap}
              variant="primary"
              size={18}
            />

            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[var(--fg)]">
                Quick Actions
              </h2>

              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                Akses cepat ke aktivitas utama inventory.
              </p>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {actions.map((action) => (
              <QuickAction
                key={action.label}
                label={action.label}
                href={action.href}
                icon={action.icon}
                variant="secondary"
                size="sm"
                fullWidth
                className="min-w-0"
              />
            ))}
          </div>
        </section>

        {/* FILTERS */}

        <section className="border-t border-[var(--border-soft)] pt-5">
          <div className="mb-4 flex items-start gap-3">
            <IconWrapper
              icon={Filter}
              variant="primary"
              size={18}
            />

            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[var(--fg)]">
                Filter Inventory
              </h2>

              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                Atur rentang waktu dan gudang untuk data inventory.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <SearchableSelect
              label="Rentang Waktu"
              value={range}
              onChange={(value) => {
                const nextValue = String(value);

                if (
                  nextValue === "7d" ||
                  nextValue === "30d" ||
                  nextValue === "90d"
                ) {
                  onRangeChange(nextValue);
                }
              }}
              options={[
                { label: "7 Hari", value: "7d" },
                { label: "30 Hari", value: "30d" },
                { label: "90 Hari", value: "90d" },
              ]}
            />

            <SearchableSelect
              label="Gudang"
              value={warehouseId}
              onChange={(value) =>
                onWarehouseChange(String(value))
              }
              options={[
                { label: "Semua Gudang", value: "" },
                ...warehouses.map((warehouse) => ({
                  label: warehouse.name,
                  value: warehouse.id,
                })),
              ]}
              placeholder="Semua Gudang"
            />
          </div>
        </section>
      </div>
    </GlassCard>
  );
}