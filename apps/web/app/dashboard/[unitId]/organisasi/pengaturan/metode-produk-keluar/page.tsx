//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\pengaturan\metode-produk-keluar\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import ProductOutflowMethods from "@/components/company/units/setting/ProductOutflowMethods";

export default function ProductOutflowMethodsPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  return (
    <ProductOutflowMethods
      unitId={unitId}
      showHeader
    />
  );
}