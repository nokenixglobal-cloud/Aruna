//===============================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\konstruksi\pengaturan\konfigurasi-produk\page.tsx
//===============================================================================================

"use client";

import { useParams } from "next/navigation";
import ProductConfigurationManager from "@/components/company/units/setting/ProductConfigurationManager";

export default function KonstruksiProductConfigPage() {
  const params = useParams();

  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  if (!unitId) return null;

  return (
    <ProductConfigurationManager
      unitId={unitId}
    />
  );
}