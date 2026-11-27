//===================================================================
// apps\web\shared\unit-features\inventory\stock-in\components\StockInCreateHeader.tsx
//===================================================================

"use client";

import {
  ArrowLeft,
  Boxes,
  ClipboardList,
  PackagePlus,
  Warehouse,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SummaryCard from "@/components/ui/cards/SummaryCard";

interface StockInCreateHeaderProps {
  onBack: () => void;
  disabled?: boolean;

  totalItems: number;
  totalQuantity: number;
  reasonLabel: string;
  warehouseName?: string;
}

export default function StockInCreateHeader({
  onBack,
  disabled = false,
  totalItems,
  totalQuantity,
  reasonLabel,
  warehouseName,
}: StockInCreateHeaderProps) {
  return (
    <>
      <PageHeader
        title="Buat Stock In"
        subtitle="Catat penerimaan barang secara terstruktur ke gudang inventory."
        icon={<PackagePlus size={24} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={<ArrowLeft size={18} />}
            onClick={onBack}
            disabled={disabled}
          >
            Kembali
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={Boxes}
          label="Total Item"
          value={totalItems}
        />

        <SummaryCard
          icon={PackagePlus}
          label="Total Qty"
          value={totalQuantity}
        />

        <SummaryCard
          icon={ClipboardList}
          label="Sumber"
          value={reasonLabel}
        />

        <SummaryCard
          icon={Warehouse}
          label="Gudang"
          value={warehouseName || "Belum dipilih"}
        />
      </div>
    </>
  );
}