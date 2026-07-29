//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\pengaturan\kandang\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import WarehouseSettingsSection from "@/components/company/units/setting/WarehouseSettingsSection";

export default function KandangPage() {
  const params = useParams();

  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  const API = process.env.NEXT_PUBLIC_API_URL!;

  if (!unitId) return null;

  return (
    <WarehouseSettingsSection
      entityLabel="Unit Usaha"
      entityId={unitId}
      fetchUrl={`${API}/units/${unitId}/warehouses`}
      saveUrl={`${API}/units/${unitId}/warehouses`}
      backUrl={`/dashboard/${unitId}/organisasi/pengaturan`}
      itemLabel="Kandang"
    />
  );
}