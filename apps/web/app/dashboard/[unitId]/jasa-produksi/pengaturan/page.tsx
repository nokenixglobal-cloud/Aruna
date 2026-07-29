//===========================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\pengaturan\page.tsx
//===========================================================================
"use client";

import { useParams } from "next/navigation";
import UnitSettingsMenu from "@/components/company/units/setting/UnitSettingsMenu";

export default function JasaProduksiUnitSettingsPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  return (
    <UnitSettingsMenu
      unitId={unitId}
      basePath="jasa-produksi"
    />
  );
}
