//============================================================================
// apps\web\app\dashboard\[contextUuid]\konfigurasi\konfigurasi-produk\page.tsx
//============================================================================

"use client";

import {
  useParams,
  useRouter,
} from "next/navigation";

import {
  useDashboard,
} from "@/app/dashboard/_core/useDashboard";

import ProductConfiguration from "@/shared/unit-features/product-configuration/ProductConfiguration";

export default function KonfigurasiProdukPage() {
  const {
    user,
    tenant,
    activeUnit,
  } = useDashboard();

  const router = useRouter();

  const params =
    useParams<{
      contextUuid: string;
    }>();

  const contextUuid =
    String(
      params?.contextUuid ?? "",
    ).trim();

  // =====================================================
  // TENANT
  // =====================================================

  if (
    tenant?.id === contextUuid
  ) {
    return (
      <ProductConfiguration
        mode="TENANT"
        tenantId={contextUuid}
        companyId={
          user?.company_id ??
          undefined
        }
        unitId={undefined}
        title="Konfigurasi Produk"
        subtitle="Kelola kategori dan jenis produk untuk tenant"
        showHeader
        showBackButton
        onBack={() => router.back()}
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
      <ProductConfiguration
        mode="UNIT"
        tenantId={
          user?.tenant_id ??
          undefined
        }
        companyId={
          user?.company_id ??
          undefined
        }
        unitId={contextUuid}
        title="Konfigurasi Produk"
        subtitle="Kelola kategori dan jenis produk untuk unit usaha"
        showHeader
        showBackButton
        onBack={() => router.back()}
      />
    );
  }

  return null;
}
