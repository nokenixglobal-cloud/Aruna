//=======================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\pengaturan\pos-pricing\page.tsx
//=======================================================================================

"use client";

import { useParams } from "next/navigation";
import PosPricingSettingsSection from "@/components/company/units/setting/PosPricingSettingsSection";

export default function JasaProduksiPosSettingsPage() {
  const params = useParams();

  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  if (!unitId) return null;

  return (
    <PosPricingSettingsSection />
  );
}