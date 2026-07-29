//=============================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\perdagangan-retail\products\create\page.tsx
//=============================================================================
"use client";

import { useParams } from "next/navigation";
import ProductCreateStep1 from "@/components/company/units/products-master/ProductsCreateStep1";

export default function ProductsCreateStep1Page() {
  const params = useParams();

  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  if (!unitId) return null;

  const API = process.env.NEXT_PUBLIC_API_URL!;

  return (
    <ProductCreateStep1
      unitId={unitId}
      basePath={`/dashboard/${unitId}/perdagangan-retail`}
      apiEndpoint={`${API}/products`}
    />
  );
}