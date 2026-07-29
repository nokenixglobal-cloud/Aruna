//===================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\pengaturan\gudang\page.tsx
//===================================================================================

"use client";

import { useParams } from "next/navigation";
import WarehouseSettingsSection from "@/components/company/units/setting/WarehouseSettingsSection";

export default function JasaProduksiGudangPage() {
  const params = useParams();
  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  if (!unitId) return null;

  const API = process.env.NEXT_PUBLIC_API_URL!;

  return (
    <WarehouseSettingsSection
      entityLabel="Unit Usaha"
      entityId={unitId}
      fetchUrl={`${API}/units/${unitId}/warehouses`}
      saveUrl={`${API}/units/${unitId}/warehouses`}
      backUrl={`/dashboard/${unitId}/jasa-produksi/pengaturan`}
    />
  );
}
