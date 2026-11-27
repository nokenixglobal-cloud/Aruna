//====================================================
// apps/web/app/dashboard/[contextUuid]/assembled-products/page.tsx
//====================================================

"use client";

import { useParams } from "next/navigation";
import AssembledProductsMaster from "@/shared/unit-features/assembled-products/assembled-products-master/AssembledProductsMaster";
import { useDashboard } from "@/app/dashboard/_core";

export default function Page() {
  const params = useParams<{contextUuid: string;}>();
  const {tenant, activeUnit} = useDashboard();
  const contextUuid = String(params?.contextUuid ?? "",).trim();
  if (!contextUuid) {return null;}
  const API = process.env.NEXT_PUBLIC_API_URL!;

  // =====================================================
  // TENANT
  // =====================================================

  if (
    tenant?.id === contextUuid
  ) {
    return (
      <AssembledProductsMaster
        mode="TENANT"
        entityId={contextUuid}
        basePath={`/dashboard/${contextUuid}/persediaan`}
        apiEndpoint={`${API}/assembled-products`}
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
      <AssembledProductsMaster
        mode="UNIT"
        entityId={contextUuid}
        basePath={`/dashboard/${contextUuid}/persediaan`}
        apiEndpoint={`${API}/assembled-products`}
      />
    );
  }

  return null;
}