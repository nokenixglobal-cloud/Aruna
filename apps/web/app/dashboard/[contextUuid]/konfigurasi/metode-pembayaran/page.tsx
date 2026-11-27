//===========================================================================
//apps\web\app\dashboard\[contextUuid]\konfigurasi\metode-pembayaran\page.tsx
//===========================================================================

"use client";

import { useParams } from "next/navigation";
import MetodePembayaranPage from "@/shared/base-features/metode-pembayaran";
import { useDashboard } from "@/app/dashboard/_core";
export default function MetodePembayaranRoute() {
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
      <MetodePembayaranPage
        mode="TENANT"
        tenantId={
          contextUuid
        }
      />
    );
  }

  return null;
}