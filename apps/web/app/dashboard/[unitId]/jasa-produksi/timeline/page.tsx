//=============================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\jasa-produksi\timeline\page.tsx
//=============================================================================

"use client";

import { useParams } from "next/navigation";
import ProductionTimeline from "@/components/company/units/production/ProductionTimeline";

export default function TimelinePage() {
  const params = useParams();

  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId || "";

  if (!unitId) return null;

  return (
    <ProductionTimeline
      unitId={unitId}
      autoLoadFirst={true}
    />
  );
}