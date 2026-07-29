//===================================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\assembled-products\[id]\components\page.tsx
//===================================================================================================

"use client";

import { useParams } from "next/navigation";
import AssembledComponents from "@/components/company/units/assembled/AssembledComponents";

export default function Page() {
  const { unitId, id } = useParams();

  return (
    <AssembledComponents
      unitId={unitId as string}
      assembledId={id as string}
    />
  );
}