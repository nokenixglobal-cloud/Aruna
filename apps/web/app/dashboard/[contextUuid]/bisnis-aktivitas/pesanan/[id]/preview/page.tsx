//=========================================================
//apps\web\app\dashboard\[contextUuid]\bisnis-aktivitas\pesanan\[id]\preview\page.tsx
//=========================================================

"use client";

import { useParams } from "next/navigation";
import { useDashboard } from "@/app/dashboard/_core";
import OrderPreview from "@/shared/unit-features/pesanan/components/OrderPreview";

export default function PesananPreviewPage() {
  const params =
    useParams<{
      contextUuid: string;
      id: string;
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

  const orderId =
    String(
      params?.id ?? "",
    ).trim();

  if (
    !contextUuid ||
    !orderId
  ) {
    return null;
  }

  // =====================================================
  // TENANT MODE
  // =====================================================

  if (
    tenant?.id ===
    contextUuid
  ) {
    return (
      <OrderPreview
        mode="TENANT"
        entityId={
          contextUuid
        }
        orderId={orderId}
        backUrl={`/dashboard/${contextUuid}/bisnis-aktivitas/pesanan`}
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
      <OrderPreview
        mode="UNIT"
        entityId={
          contextUuid
        }
        orderId={orderId}
        backUrl={`/dashboard/${contextUuid}/bisnis-aktivitas/pesanan`}
      />
    );
  }

  return null;
}
