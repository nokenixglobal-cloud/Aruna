//=====================================================================
//apps\web\app\dashboard\[contextUuid]\konfigurasi\pos-pricing\page.tsx
//=====================================================================

"use client";

import { useParams } from "next/navigation";
import PosPricingSettingsSection from "@/shared/unit-features/pengaturan/sections/PosPricingSettingsSection";
export default function Page() {
  const params = useParams<{unitUuid: string;}>();
  const unitUuid = params?.unitUuid; 
  if (!unitUuid) {return null;}
  return (<PosPricingSettingsSection />);
}