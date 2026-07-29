//=======================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\perdagangan-retail\products\[productId]\edit\page.tsx
//=======================================================================================

"use client";

import { useParams } from "next/navigation";
import EditProduct from "@/components/company/units/products-master/EditProduct";

export default function ProductEditPage() {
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
    <EditProduct
      unitId={unitId}
      productId={productId}
      basePath={`/dashboard/${unitId}/perdagangan-retail`}
      apiEndpoint={`${API}/products`}
    />
  );
}