//=========================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\pengaturan\customer-types\page.tsx
//=========================================================================================

"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";

import CustomerTypesSection from "@/components/company/units/setting/CustomerTypesSection";

export default function Page() {
  const params = useParams();
  const unitId = params?.unitId as string;

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  /* ================= URL BUILDER ================= */
  const { fetchUrl, saveUrl } = useMemo(() => {
    if (!unitId) return { fetchUrl: "", saveUrl: "" };

    return {
      fetchUrl: `${API}/customer-types?unit_uuid=${unitId}`,
      saveUrl: `${API}/customer-types`,
    };
  }, [API, unitId]);

  /* ================= GUARD ================= */
  if (!unitId) return null;

  return (
    <CustomerTypesSection
      entityLabel="Unit Usaha"
      entityId={unitId}
      fetchUrl={fetchUrl}
      saveUrl={saveUrl}
      backUrl={`/dashboard/${unitId}/jasa-produksi/pengaturan`}
    />
  );
}