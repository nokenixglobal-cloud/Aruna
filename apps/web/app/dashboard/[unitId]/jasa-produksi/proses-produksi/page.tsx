//=============================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\proses-produksi\page.tsx
//=============================================================================

"use client";

import { useParams } from "next/navigation";
import ProductionCommandCenter from "@/components/company/units/production/ProductionCommandCenter";

export default function ProductionProcessPage() {
  const params = useParams();

  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  if (!unitId) return null;

  return (
    <ProductionCommandCenter
      unitId={unitId}
    />
  );
}