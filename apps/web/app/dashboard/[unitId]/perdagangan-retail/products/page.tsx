//======================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\perdagangan-retail\products\page.tsx
//======================================================================

"use client";

import { useParams } from "next/navigation";
import ProductMaster from "@/components/company/units/products-master/ProductsMaster";

export default function ProductsPage() {
  const params = useParams();

  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  if (!unitId) return null;

  const API = process.env.NEXT_PUBLIC_API_URL!;

  return (
    <ProductMaster
      unitId={unitId}
      basePath={`/dashboard/${unitId}/perdagangan-retail`}
      apiEndpoint={`${API}/products`}
    />
  );
}