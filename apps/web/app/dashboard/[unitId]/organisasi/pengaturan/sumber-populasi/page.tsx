//========================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\pengaturan\sumber-populasi\page.tsx
//========================================================================================

"use client";

import { useParams } from "next/navigation";
import PopulationSourceTypes from "@/components/company/units/setting/PopulationSourceTypes";

export default function PopulationSourceTypesPage() {
  const params = useParams();

  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  if (!unitId) return null;

  return (
    <PopulationSourceTypes
      unitId={unitId}
      showHeader
    />
  );
}