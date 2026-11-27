//=================================================================================
// apps/web/shared/unit-features/inventory/stock-opname/components/StockOpnameHeader.tsx
//=================================================================================

"use client";

import React from "react";
import {
  ArrowLeft,
  ClipboardCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

type StockOpnameHeaderProps = {
  totalOpname: number;
  draftOpname: number;
  finalizedOpname: number;
  totalDifference: number;
};

export default function StockOpnameHeader({
  totalOpname,
  draftOpname,
  finalizedOpname,
  totalDifference,
}: StockOpnameHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    router.back();
  };

  return (
    <>
      <PageHeader
        title="Stock Opname"
        subtitle="Kelola pencatatan dan pemeriksaan stok fisik inventory."
        icon={
          <ClipboardCheck
            size={22}
          />
        }
        gradient
        className="mt-3"
        actions={
          <ActionButton
            type="button"
            variant="secondary"
            size="md"
            icon={ArrowLeft}
            onClick={handleBack}
            label="Kembali"
          />
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Total Opname"
          value={totalOpname}
        />

        <SummaryCard
          label="Draft"
          value={draftOpname}
        />

        <SummaryCard
          label="Finalized"
          value={finalizedOpname}
        />

        <SummaryCard
          label="Total Selisih"
          value={totalDifference}
        />
      </div>
    </>
  );
}
