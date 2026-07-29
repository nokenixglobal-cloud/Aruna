//===========================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\pengaturan\identitas-unit\page.tsx
//===========================================================================================

"use client";

import { useParams } from "next/navigation";
import BusinessIdentityProfile from "@/components/company/units/setting/BusinessIdentityProfile";

export default function JasaProduksiUnitIdentityPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  const API = process.env.NEXT_PUBLIC_API_URL!;

  if (!unitId) return null;

  return (
    <BusinessIdentityProfile
      entityLabel="Unit Usaha"
      fetchUrl={`${API}/units/${unitId}/identity`}
      updateUrl={`${API}/units/${unitId}/identity`}
      backUrl={`/dashboard/${unitId}/jasa-produksi/pengaturan`}
      uploadLogoUrl={`${API}/upload/unit-logo`}
    />
  );
}
