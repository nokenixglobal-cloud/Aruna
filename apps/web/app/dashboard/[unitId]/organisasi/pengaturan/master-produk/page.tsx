//===================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\pengaturan\master-produk\page.tsx
//===================================================================================

"use client";

import { useParams } from "next/navigation";
import MasterProductManager from "@/components/company/units/setting/MasterProductManager";

export default function MasterProdukPage() {
  const params = useParams();

  const unitId =
    params?.unitId as string;

  if (!unitId) return null;

  return (
    <MasterProductManager
      unitId={unitId}
    />
  );
}