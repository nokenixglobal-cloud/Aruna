//========================================================================
// apps\web\app\dashboard\[contextUuid]\assembled-products\create\page.tsx
//========================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import AssembledProductsCreate from "@/shared/unit-features/assembled-products/assembled-products-create/AssembledProductsCreate";
import { useDashboard } from "@/app/dashboard/_core";

export default function AssembledProductsCreatePage() {
  const params = 
    useParams<{
      contextUuid: string;
    }>();

  const router = useRouter();

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  const contextUuid =
    String(
      params?.contextUuid ?? "",
    ).trim();

  if (!contextUuid) {
    return null;
  }

  // =====================================================
  // TENANT
  // =====================================================

  if (
    tenant?.id === contextUuid
  ) {
    return (
      <AssembledProductsCreate
        mode="TENANT"
        entityId={contextUuid}
        showBackButton
        onBack={() =>
          router.back()
        }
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
      <AssembledProductsCreate
        mode="UNIT"
        entityId={contextUuid}
        showBackButton
        onBack={() =>
          router.back()
        }
      />
    );
  }

  return null;
}