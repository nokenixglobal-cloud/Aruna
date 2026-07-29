//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\pengaturan\customer-types\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import CustomerTypesSection from "@/components/company/units/setting/CustomerTypesSection";

export default function CustomerTypesPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  return (
    <CustomerTypesSection
      entityLabel="Peternakan"
      entityId={unitId}
      fetchUrl={`/api/organisasi/${unitId}/customer-types`}
      saveUrl={`/api/organisasi/${unitId}/customer-types`}
      backUrl={`/dashboard/${unitId}/organisasi/pengaturan`}
    />
  );
}