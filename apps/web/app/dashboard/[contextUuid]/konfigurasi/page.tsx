//=========================================================
//apps\web\app\dashboard\[contextUuid]\konfigurasi\page.tsx
//=========================================================

"use client";
import { useParams } from "next/navigation";
import UnitSettingsPage from "@/shared/unit-features/pengaturan/components/UnitSettingsPage";

export default function PengaturanPage() {
  const params = useParams<{contextUuid: string}>();
  const contextUuid = String(params?.contextUuid ?? "").trim();

  return (
    <UnitSettingsPage
      unitUuid={contextUuid}
    />
  );
}

