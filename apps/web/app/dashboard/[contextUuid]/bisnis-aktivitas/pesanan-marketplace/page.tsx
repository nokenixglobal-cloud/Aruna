//===================================================================
//apps\web\app\dashboard\[contextUuid]\bisnis-aktivitas\pesanan-marketplace\page.tsx
//===================================================================

"use client";

import { useParams } from "next/navigation";
import MarketplaceOrders from "@/shared/unit-features/pesanan-marketplace/MarketplaceOrders";
import { useDashboard } from "@/app/dashboard/_core";

export default function PesananMarketplacePage() {
  const params = useParams<{contextUuid: string}>();
  const {tenant, activeUnit, units, loading} = useDashboard();
  const contextUuid = String(params?.contextUuid ?? "").trim();
  const matchingUnit =
    activeUnit?.id === contextUuid
      ? activeUnit
      : units.find((unit) => {
          const unitRecord = unit as typeof unit & { unit_uuid?: string };
          return String(unitRecord.unit_uuid ?? unitRecord.id ?? "").trim() === contextUuid;
        }) ?? null;

  // =====================================================
  // TENANT
  // =====================================================

  if (
    tenant?.id === contextUuid
  ) {
    return (
      <MarketplaceOrders
        mode="TENANT"
        showHeader
        entityLabel="Tenant"
        entityId={contextUuid}
        fetchUrl="/api/inventory/orders"
        saveUrl="/api/inventory/orders"
        backUrl={`/dashboard/${contextUuid}`}
        itemLabel="Pesanan Marketplace"
      />
    );
  }

  // =====================================================
  // UNIT
  // =====================================================

  if (matchingUnit) {
    return (
      <MarketplaceOrders
        mode="UNIT"
        showHeader
        entityLabel="Unit Usaha"
        entityId={contextUuid}
        fetchUrl="/api/inventory/orders"
        saveUrl="/api/inventory/orders"
        backUrl={`/dashboard/${contextUuid}`}
        itemLabel="Pesanan Marketplace"
      />
    );
  }

  if (loading) {
    return <div className="p-6 text-sm text-[var(--text-soft)]">Memuat konteks pesanan...</div>;
  }

  return (
    <div className="p-6 text-sm text-[var(--text-soft)]">
      Konteks tenant atau unit untuk pesanan marketplace tidak ditemukan.
    </div>
  );
}
