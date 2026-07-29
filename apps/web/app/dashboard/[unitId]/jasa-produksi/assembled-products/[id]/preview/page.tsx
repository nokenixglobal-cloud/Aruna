//================================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\assembled-products\[id]\preview\page.tsx
//================================================================================================

"use client";

import { useParams } from "next/navigation";
import AssembledPreview from "@/components/company/units/assembled/AssembledPreview";

export default function Page() {
  const { id, unitId } = useParams<{
    id: string;
    unitId: string;
  }>();

  return (
    <AssembledPreview
      assembledId={id}
      unitId={unitId}
    />
  );
}