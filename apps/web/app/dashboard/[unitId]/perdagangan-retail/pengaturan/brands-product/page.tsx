//===============================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\perdagangan-retail\pengaturan\brands-product\page.tsx
//===============================================================================================

"use client";

import { useParams } from "next/navigation";
import BrandConfigurationManager from "@/components/company/units/setting/BrandConfigurationManager";

export default function BrandsProductPage() {
  const params = useParams();

  const unitId = params?.unitId as string;

  const tenantId = "";   
  const companyId = ""; 

  return (
    <BrandConfigurationManager
      showHeader={true}
      unitId={unitId}
    />
  );
}