//===================================================================
//apps\web\app\dashboard\[contextUuid]\konfigurasi\warehouse\page.tsx
//===================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import Warehouses from "@/shared/unit-features/warehouse/Warehouses";
import { useDashboard } from "@/app/dashboard/_core";

export default function WarehousePage() {
  const params = useParams<{contextUuid: string}>();
  const router = useRouter();
  const {tenant, activeUnit} = useDashboard();
  const contextUuid = String(params?.contextUuid ?? "").trim();

  // =====================================================
  // TENANT
  // =====================================================

  if (
    tenant?.id === contextUuid
  ) {
    return (
      <Warehouses
        mode="TENANT"
        showHeader
        entityLabel="Tenant"
        entityId={contextUuid}
        fetchUrl="/api/warehouses"
        saveUrl="/api/warehouses"
        backUrl={`/dashboard/${contextUuid}/unit-konfigurasi`}
        itemLabel="Gudang"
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
      <Warehouses
        mode="UNIT"
        showHeader
        entityLabel="Unit Usaha"
        entityId={contextUuid}
        fetchUrl="/api/warehouses"
        saveUrl="/api/warehouses"
        backUrl={`/dashboard/${contextUuid}/unit-konfigurasi`}
        itemLabel="Gudang"
      />
    );
  }

  return null;
}