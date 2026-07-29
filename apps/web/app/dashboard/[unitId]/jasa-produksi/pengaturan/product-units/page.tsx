//=========================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\pengaturan\product-units\page.tsx
//=========================================================================================

"use client";

import { useParams } from "next/navigation";
import ProductUnitsManagerSection from "@/components/company/units/setting/ProductUnitsManagerSection";

export default function JasaProduksiProductUnitsPage() {
  const params = useParams();

  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  if (!unitId) return null;

  return (
    <ProductUnitsManagerSection
      unitId={unitId}
    />
  );
}