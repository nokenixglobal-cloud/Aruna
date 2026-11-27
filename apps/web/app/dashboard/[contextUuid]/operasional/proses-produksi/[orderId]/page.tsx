//=====================================================================
// apps\web\app\dashboard\[unitUuid]\proses-produksi\[orderId]\page.tsx
//=====================================================================

"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function ProductionOrderDetailPage() {
  const params = useParams<{ contextUuid: string }>();
  const router = useRouter();
  const contextUuid = String(params?.contextUuid ?? "").trim();

  useEffect(() => {
    if (contextUuid) {
      router.replace(
        `/dashboard/${contextUuid}/operasional/proses-produksi`,
      );
    }
  }, [contextUuid, router]);

  return null;
}