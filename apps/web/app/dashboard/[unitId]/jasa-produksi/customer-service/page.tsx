//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\customer-service\page.tsx
//=================================================================================

"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";

import CustomerServiceSection from "@/components/company/units/customer-service/CustomerServiceSection";

export default function Page() {
  const params = useParams();
  const unitId = params?.unitId as string;

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  const { fetchUrl, saveUrl, typesUrl } = useMemo(() => {
    if (!unitId) return { fetchUrl: "", saveUrl: "", typesUrl: "" };

    return {
      fetchUrl: `${API}/customers?unit_uuid=${unitId}`,
      saveUrl: `${API}/customers`,
      typesUrl: `${API}/customer-types?unit_uuid=${unitId}`,
    };
  }, [API, unitId]);

  if (!unitId) return null;

  return (
    <CustomerServiceSection
      unitId={unitId}
      fetchUrl={fetchUrl}
      saveUrl={saveUrl}
      typesUrl={typesUrl}
    />
  );
}