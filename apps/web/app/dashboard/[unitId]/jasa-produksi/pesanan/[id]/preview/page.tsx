//=====================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\pesanan\[id]\preview\page.tsx
//=====================================================================================

"use client";

import { useParams } from "next/navigation";
import AssembledPreview from "@/components/company/units/assembled/AssembledPreview";

export default function Page() {
  const { id, unitId } = useParams();

  return (
    <AssembledPreview
      assembledId={id as string}
      unitId={unitId as string}
    />
  );
}