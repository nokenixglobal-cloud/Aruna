//======================================================
// apps\web\app\dashboard\[contextUuid]\penjualan\page.tsx
//======================================================

"use client";

import { useParams } from "next/navigation";
import { useDashboard } from "@/app/dashboard/_core";
import PenjualanPage from "@/shared/unit-features/penjualan/pages/PenjualanPage";

export default function Page() {
  const params = useParams<{ contextUuid: string }>();
  const { tenant, activeUnit } = useDashboard();

  const contextUuid = String(
    params?.contextUuid ?? "",
  ).trim();

  if (!contextUuid) {
    return null;
  }

  if (tenant?.id === contextUuid) {
    return (
      <PenjualanPage
        mode="TENANT"
        entityId={contextUuid}
      />
    );
  }

  if (activeUnit?.id === contextUuid) {
    return (
      <PenjualanPage
        mode="UNIT"
        entityId={contextUuid}
      />
    );
  }

  return null;
}