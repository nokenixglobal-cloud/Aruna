//===================================================================
// apps\web\shared\unit-features\inventory\stock-out\components\StockOutCreateHeader.tsx
//===================================================================

"use client";

import {
  ArrowDownToLine,
  ArrowLeft,
  ClipboardList,
  PackageSearch,
  Warehouse,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";

interface StockOutCreateHeaderProps {
  totalItems: number;
  totalQuantity: number;
  sourceLabel: string;
  warehouseName: string;
  onBack: () => void;
}

export default function StockOutCreateHeader({
  totalItems,
  totalQuantity,
  sourceLabel,
  warehouseName,
  onBack,
}: StockOutCreateHeaderProps) {
  return (
    <>
      <PageHeader
        title="Buat Stock Out"
        subtitle="Catat pengeluaran barang dari inventory."
        icon={
          <ArrowDownToLine
            size={24}
          />
        }
        gradient
        className="mt-3"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <ActionButton
              variant="outline"
              icon={
                <ArrowLeft
                  size={18}
                />
              }
              onClick={onBack}
            >
              Kembali
            </ActionButton>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={ClipboardList}
          label="Total Item"
          value={totalItems}
        />

        <SummaryCard
          icon={PackageSearch}
          label="Total Qty"
          value={totalQuantity}
        />

        <SummaryCard
          icon={ArrowDownToLine}
          label="Sumber"
          value={sourceLabel}
        />

        <SummaryCard
          icon={Warehouse}
          label="Gudang"
          value={warehouseName}
        />
      </div>
    </>
  );
}