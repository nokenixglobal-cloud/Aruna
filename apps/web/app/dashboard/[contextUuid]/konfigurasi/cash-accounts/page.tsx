//===================================================================
// apps\web\app\dashboard\[contextUuid]\konfigurasi\cash-accounts\page.tsx
//===================================================================

"use client";

import { useParams } from "next/navigation";
import CashAccountsPage from "@/shared/base-features/cash-accounts";
import { useDashboard } from "@/app/dashboard/_core";

export default function CashAccountsRoute() {
  const params = useParams<{contextUuid: string}>();
  const {tenant} = useDashboard();
  const contextUuid = String(params?.contextUuid ?? "").trim();

  /* =====================================================
     TENANT
  ===================================================== */

  if (
    tenant?.id === contextUuid
  ) {
    return (
      <CashAccountsPage
        mode="TENANT"
        tenantId={
          contextUuid
        }
      />
    );
  }

  return null;
}