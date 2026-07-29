//================================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\assembled-products\[id]\pricing\page.tsx
//================================================================================================

"use client";

import { useParams } from "next/navigation";
import AssembledPricing from "@/components/company/units/assembled/AssembledPricing";

export default function Page() {
  const { unitId, id } = useParams();

  return (
    <AssembledPricing
      unitId={unitId as string}
      assembledId={id as string}
    />
  );
}