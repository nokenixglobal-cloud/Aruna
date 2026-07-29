//===========================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\proses-produksi\[orderId]\page.tsx
//===========================================================================================

"use client";

import { useParams } from "next/navigation";
import ProductionOrderDetail from "@/components/company/units/production/ProductionOrderDetail";

export default function ProductionOrderDetailPage(){
  const params = useParams();

  const unitId = Array.isArray(params?.unitId) ? params.unitId[0] : params?.unitId;
  const orderId = Array.isArray(params?.orderId) ? params.orderId[0] : params?.orderId;

  if(!unitId || !orderId) return null;

  return <ProductionOrderDetail unitId={unitId} orderId={orderId} />;
}