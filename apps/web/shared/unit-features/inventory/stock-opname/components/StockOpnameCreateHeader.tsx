//=================================================================================
// apps/web/shared/unit-features/inventory/stock-opname/components/StockOpnameCreateHeader.tsx
//=================================================================================

"use client";

import React from "react";
import { ArrowLeft } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

type StockOpnameCreateHeaderProps = {
  totalItems: number;
  totalDifference: number;
  onBack?: () => void;
};

export default function StockOpnameCreateHeader({
  totalItems,
  totalDifference,
  onBack,
}: StockOpnameCreateHeaderProps) {
  return (
    <>
      <PageHeader
        title="Buat Stock Opname"
        subtitle="Lakukan pencatatan stok fisik dan bandingkan dengan stok sistem."
        backButton={
          onBack ? (
            <ActionButton
              type="button"
              variant="ghost"
              size="sm"
              icon={ArrowLeft}
              onClick={onBack}
              label="Kembali"
              className="
                text-white/70
                hover:bg-transparent
                hover:text-white
              "
            />
          ) : undefined
        }
        gradient
        className="mt-3"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SummaryCard
          label="Total Item"
          value={totalItems}
        />

        <SummaryCard
          label="Total Selisih"
          value={totalDifference}
        />
      </div>
    </>
  );
}

