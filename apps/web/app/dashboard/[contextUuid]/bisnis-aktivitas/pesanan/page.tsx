//===================================================================
//apps\web\app\dashboard\[contextUuid]\bisnis-aktivitas\pesanan\page.tsx
//===================================================================

"use client";

import { useParams } from "next/navigation";
import Orders from "@/shared/unit-features/pesanan/Orders";
import { useDashboard } from "@/app/dashboard/_core";

export default function PesananPage() {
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
      <Orders
        mode="TENANT"
        showHeader
        entityLabel="Tenant"
        entityId={contextUuid}
        fetchUrl="/api/inventory/orders?source=dashboard"
        saveUrl="/api/inventory/orders"
        basePath={`/dashboard/${contextUuid}/bisnis-aktivitas/pesanan`}
        backUrl={`/dashboard/${contextUuid}`}
        itemLabel="Pesanan"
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
      <Orders
        mode="UNIT"
        showHeader
        entityLabel="Unit Usaha"
        entityId={contextUuid}
        fetchUrl="/api/inventory/orders?source=dashboard"
        saveUrl="/api/inventory/orders"
        basePath={`/dashboard/${contextUuid}/bisnis-aktivitas/pesanan`}
        backUrl={`/dashboard/${contextUuid}`}
        itemLabel="Pesanan"
      />
    );
  }

  return null;
}
