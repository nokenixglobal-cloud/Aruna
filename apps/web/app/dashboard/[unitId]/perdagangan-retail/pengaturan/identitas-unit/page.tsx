//=======================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\perdagangan-retail\pengaturan\identitas-unit\page.tsx
//=======================================================================================

"use client";

import { useParams } from "next/navigation";
import BusinessIdentityProfile from "@/components/company/units/setting/BusinessIdentityProfile";

export default function RetailUnitIdentityPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  const API = process.env.NEXT_PUBLIC_API_URL!;

  if (!unitId) return null;

  return (
    <BusinessIdentityProfile
      entityLabel="Unit Usaha"

      // ✅ SEKARANG PAKAI ENDPOINT IDENTITY
      fetchUrl={`${API}/units/${unitId}/identity`}
      updateUrl={`${API}/units/${unitId}/identity`}

      backUrl={`/dashboard/${unitId}/perdagangan-retail/pengaturan`}
      uploadLogoUrl={`${API}/upload/unit-logo`}
    />
  );
}
