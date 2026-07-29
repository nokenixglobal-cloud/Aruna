//===============================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\perdagangan-retail\pengaturan\gudang\page.tsx
//===============================================================================

"use client";

import { useParams } from "next/navigation";
import WarehouseSettingsSection from "@/components/company/units/setting/WarehouseSettingsSection";

export default function RetailGudangPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  const API = process.env.NEXT_PUBLIC_API_URL!;

  return (
    <WarehouseSettingsSection
      entityLabel="Unit Usaha"
      entityId={unitId}
      fetchUrl={`${API}/units/${unitId}/warehouses`}
      saveUrl={`${API}/units/${unitId}/warehouses`}
      backUrl={`/dashboard/${unitId}/perdagangan-retail/pengaturan`}
    />
  );
}
