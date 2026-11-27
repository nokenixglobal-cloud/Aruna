//======================================================================
//apps\web\app\dashboard\[contextUuid]\bisnis-aktivitas\pesanan-marketplace\[id]\page.tsx
//======================================================================

"use client";

import { useParams } from "next/navigation";
import { useDashboard } from "@/app/dashboard/_core";
import OrderPreview from "@/shared/unit-features/pesanan/components/OrderPreview";

export default function MarketplaceOrderDetailPage() {
  const params = useParams<{ contextUuid: string; id: string }>();
  const { tenant, activeUnit, units, loading } = useDashboard();
  const contextUuid = String(params?.contextUuid ?? "").trim();
  const orderId = String(params?.id ?? "").trim();
  const matchingUnit =
    activeUnit?.id === contextUuid
      ? activeUnit
      : units.find((unit) => {
          const unitRecord = unit as typeof unit & { unit_uuid?: string };
          return String(unitRecord.unit_uuid ?? unitRecord.id ?? "").trim() === contextUuid;
        }) ?? null;
  const backUrl = `/dashboard/${contextUuid}/pesanan-marketplace`;

  if (!contextUuid || !orderId) {
    return <div className="p-6 text-sm text-[var(--text-soft)]">Data detail pesanan tidak valid.</div>;
  }

  if (tenant?.id === contextUuid) {
    return (
      <OrderPreview
        mode="TENANT"
        entityId={contextUuid}
        orderId={orderId}
        fetchUrl="/api/inventory/orders"
        backUrl={backUrl}
      />
    );
  }

  if (matchingUnit) {
    return (
      <OrderPreview
        mode="UNIT"
        entityId={contextUuid}
        orderId={orderId}
        fetchUrl="/api/inventory/orders"
        backUrl={backUrl}
      />
    );
  }

  if (loading) {
    return <div className="p-6 text-sm text-[var(--text-soft)]">Memuat detail pesanan...</div>;
  }

  return <div className="p-6 text-sm text-[var(--text-soft)]">Konteks tenant atau unit tidak ditemukan.</div>;
}
