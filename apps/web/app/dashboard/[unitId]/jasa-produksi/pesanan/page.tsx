//========================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\pesanan\page.tsx
//========================================================================

"use client";

import { useParams } from "next/navigation";
import { useMemo } from "react";

import OrdersPage from "@/components/company/units/orders/OrdersPage";

export default function Page() {
  const params = useParams();
  const unitId = params?.unitId as string;

  // 🔥 FIX BASE URL (hapus /api)
  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  const { fetchUrl, basePath } = useMemo(() => {
    if (!unitId) {
      return {
        fetchUrl: "",
        basePath: "",
      };
    }

    return {
      // 🔥 FIX ENDPOINT
      fetchUrl: `${API}/inventory/orders?unit_uuid=${unitId}`,

      basePath: `/dashboard/${unitId}/jasa-produksi/pesanan`,
    };
  }, [API, unitId]);

  if (!unitId) return null;

  return (
    <OrdersPage
      unitId={unitId}
      fetchUrl={fetchUrl}
      basePath={basePath}
    />
  );
}