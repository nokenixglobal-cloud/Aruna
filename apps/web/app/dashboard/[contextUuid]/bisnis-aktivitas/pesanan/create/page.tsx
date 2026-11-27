//=============================================================================
//apps\web\app\dashboard\[contextUuid]\bisnis-aktivitas\pesanan\create\page.tsx
//=============================================================================

"use client";

import { useParams } from "next/navigation";

import { useDashboard } from "@/app/dashboard/_core";

import OrderCreateGlobal from "@/shared/unit-features/pesanan/components/OrderCreateGlobal";

export default function PesananCreatePage() {
  const params =
    useParams<{
      contextUuid: string;
    }>();

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  const contextUuid =
    String(
      params?.contextUuid ??
        "",
    ).trim();

  // =====================================================
  // TENANT MODE
  // =====================================================

  if (
    tenant?.id ===
    contextUuid
  ) {
    return (
      <OrderCreateGlobal
        mode="TENANT"
        entityId={
          contextUuid
        }
        basePath={`/dashboard/${contextUuid}/bisnis-aktivitas/pesanan`}
        saveUrl="/api/inventory/orders"
      />
    );
  }

  // =====================================================
  // UNIT MODE
  // =====================================================

  if (
    activeUnit?.id ===
    contextUuid
  ) {
    return (
      <OrderCreateGlobal
        mode="UNIT"
        entityId={
          contextUuid
        }
        basePath={`/dashboard/${contextUuid}/bisnis-aktivitas/pesanan`}
        saveUrl="/api/inventory/orders"
      />
    );
  }

  // =====================================================
  // INVALID CONTEXT
  // =====================================================

  return null;
}
