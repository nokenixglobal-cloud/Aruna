//====================================================
// apps/web/app/dashboard/[unitUuid]/timeline/page.tsx
//====================================================

"use client";

import { useParams } from "next/navigation";

import { useDashboard } from "@/app/dashboard/_core";
import ProductionTimeline from "@/shared/unit-features/Timeline/ProductionTimeline";

export default function TimelinePage() {
  const params = useParams<{ contextUuid: string }>();
  const { tenant, activeUnit } = useDashboard();
  const contextUuid = String(params?.contextUuid ?? "").trim();

  if (!contextUuid) {
    return null;
  }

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