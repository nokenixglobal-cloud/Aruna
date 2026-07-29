//======================================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\perdagangan-retail\products\[productId]\variants\auto-generate\page.tsx
//======================================================================================================

"use client";

import { useParams } from "next/navigation";
import AutoGenerateVariants from "@/components/company/units/products-master/AutoGenerateVariants";

export default function AutoGenerateVariantsPage() {
  const params = useParams();

  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  const productId = Array.isArray(params?.productId)
    ? params.productId[0]
    : params?.productId;

  if (!unitId || !productId) return null;

  const API = process.env.NEXT_PUBLIC_API_URL!;

  return (
    <AutoGenerateVariants
      unitId={unitId}
      productId={productId}
      basePath={`/dashboard/${unitId}/perdagangan-retail`}
      apiEndpoint={`${API}/products`}
    />
  );
}