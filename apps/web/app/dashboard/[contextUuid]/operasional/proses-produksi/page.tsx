//===========================================================
// apps/web/app/dashboard/[unitUuid]/proses-produksi/page.tsx
//===========================================================

"use client";

import { useParams } from "next/navigation";

import { useDashboard } from "@/app/dashboard/_core";
import ProductionTimeline from "@/shared/unit-features/Timeline/ProductionTimeline";

export default function ProductionProcessPage() {
  const params = useParams<{ contextUuid: string }>();
  const contextUuid = String(params?.contextUuid ?? "").trim();
  const { tenant, activeUnit } = useDashboard();

  if (tenant?.id === contextUuid) {
    return (
      <ProductionTimeline
        mode="TENANT"
        tenantId={contextUuid}
      />
    );
  }

  if (activeUnit?.id === contextUuid) {
    return (
      <ProductionTimeline
        mode="UNIT"
        unitUuid={contextUuid}
      />
    );
  }

  return null;
}