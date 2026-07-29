//===================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\assembled-products\page.tsx
//===================================================================================

"use client";

import { useParams } from "next/navigation";
import AssembledProducts from "@/components/company/units/assembled/AssembledProducts";

export default function Page() {
  const { unitId } = useParams();

  return <AssembledProducts unitId={unitId as string} />;
}