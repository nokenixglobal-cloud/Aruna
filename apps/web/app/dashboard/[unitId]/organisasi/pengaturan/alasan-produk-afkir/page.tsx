//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\pengaturan\alasan-produk-afkir\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import ReasonProductOutflow from "@/components/company/units/setting/ReasonProductOutflow";

export default function ReasonProductOutflowPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  return (
    <ReasonProductOutflow
      unitId={unitId}
      showHeader
    />
  );
}