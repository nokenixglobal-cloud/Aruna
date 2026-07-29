//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\pesanan\create\page.tsx
//=================================================================================

"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";

import OrderCreateGlobal from "@/components/company/units/orders/OrderCreateGlobal";

export default function Page() {
  const params = useParams();
  const unitId = params?.unitId as string;

  const [openPayment, setOpenPayment] = useState(false);
  const [total, setTotal] = useState(0);

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  const { productsUrl, customersUrl, saveUrl, basePath } =
    useMemo(() => {
      if (!unitId)
        return {
          productsUrl: "",
          customersUrl: "",
          saveUrl: "",
          basePath: "",
        };

      return {
        productsUrl: `${API}/products?unit_uuid=${unitId}`,
        customersUrl: `${API}/customers?unit_uuid=${unitId}`,

        // 🔥 FIX DI SINI (WAJIB)
        saveUrl: `${API}/sales/orders`,

        basePath: `/dashboard/${unitId}/jasa-produksi/pesanan`,
      };
    }, [API, unitId]);

  if (!unitId) return null;

  return (
    <OrderCreateGlobal
      unitId={unitId}
      productsUrl={productsUrl}
      customersUrl={customersUrl}
      saveUrl={saveUrl}
      basePath={basePath}
      onPay={() => setOpenPayment(true)}
      onTotalChange={setTotal}
    />
  );
}