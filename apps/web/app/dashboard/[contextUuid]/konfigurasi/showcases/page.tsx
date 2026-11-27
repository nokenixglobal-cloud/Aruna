//===================================================================
// apps\web\app\dashboard\[contextUuid]\konfigurasi\showcases\page.tsx
//===================================================================

"use client";

import { useParams } from "next/navigation";
import Showcases from "@/shared/unit-features/showcases/Showcases";
import { useDashboard } from "@/app/dashboard/_core";

export default function ShowcasePage() {
  const params = useParams<{contextUuid: string}>();
  const {tenant, activeUnit} = useDashboard();
  const contextUuid = String(params?.contextUuid ?? "").trim();

  // =====================================================
  // TENANT
  // =====================================================

  if (
    tenant?.id === contextUuid
  ) {
    return (
      <Showcases
        mode="TENANT"
        showHeader
        entityLabel="Tenant"
        entityId={contextUuid}
        fetchUrl="/api/showcases"
        saveUrl="/api/showcases"
        backUrl={`/dashboard/${contextUuid}/konfigurasi`}
        itemLabel="Etalase"
      />
    );
  }

  // =====================================================
  // UNIT
  // =====================================================

  if (
    activeUnit?.id === contextUuid
  ) {
    return (
      <Showcases
        mode="UNIT"
        showHeader
        entityLabel="Unit Usaha"
        entityId={contextUuid}
        fetchUrl="/api/showcases"
        saveUrl="/api/showcases"
        backUrl={`/dashboard/${contextUuid}/konfigurasi`}
        itemLabel="Etalase"
      />
    );
  }

  return null;
}
