//==========================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\assembled-products\create\page.tsx
//==========================================================================================

"use client";

import { useParams } from "next/navigation";
import AssembledProductsCreate from "@/components/company/units/assembled/AssembledProductsCreate";

export default function Page() {
  const { unitId } = useParams();

  return (
    <AssembledProductsCreate
      unitId={unitId as string}
    />
  );
}