//==================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\perdagangan-retail\products\create\[id]\page.tsx
//==================================================================================

"use client";

import { useParams } from "next/navigation";
import ProductsCreateStep2 from "@/components/company/units/products-master/ProductsCreateStep2";

export default function ProductsCreateStep2Page() {
  const params = useParams();

  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  const productId = Array.isArray(params?.id)
    ? params.id[0]
    : params?.id;

  if (!unitId || !productId) return null;

  const API = process.env.NEXT_PUBLIC_API_URL!;

  return (
    <ProductsCreateStep2
      unitId={unitId}
      productId={productId}
      basePath={`/dashboard/${unitId}/perdagangan-retail`}
      apiEndpoint={`${API}/products`}
    />
  );
}