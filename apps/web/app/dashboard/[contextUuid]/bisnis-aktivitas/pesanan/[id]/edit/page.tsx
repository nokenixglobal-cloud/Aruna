//===============================================================
//apps\web\app\dashboard\[contextUuid]\bisnis-aktivitas\pesanan\[id]\edit\page.tsx
//===============================================================

"use client";

import { useParams } from "next/navigation";
import { useDashboard } from "@/app/dashboard/_core";
import OrderEdit from "@/shared/unit-features/pesanan/components/OrderEdit";

export default function PesananEditPage() {
  const params = useParams<{ contextUuid: string; id: string }>();
  const { tenant, activeUnit } = useDashboard();
  const contextUuid = String(params?.contextUuid ?? "").trim();
  const orderId = String(params?.id ?? "").trim();

  if (!contextUuid || !orderId) return null;

  if (tenant?.id === contextUuid) {
    return <OrderEdit mode="TENANT" entityId={contextUuid} orderId={orderId} basePath={`/dashboard/${contextUuid}/bisnis-aktivitas/pesanan`} />;
  }

  if (activeUnit?.id === contextUuid) {
    return <OrderEdit mode="UNIT" entityId={contextUuid} orderId={orderId} basePath={`/dashboard/${contextUuid}/bisnis-aktivitas/pesanan`} />;
  }

  return null;
}
