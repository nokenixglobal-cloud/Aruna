//======================================================
// apps\web\shared\unit-features\penjualan\pages\PenjualanPage.tsx
//======================================================

"use client";

import PosPage from "./PosPage";

export type PenjualanMode = "TENANT" | "UNIT";

interface PenjualanPageProps {
  mode: PenjualanMode;
  entityId: string;
}

export default function PenjualanPage({
  mode,
  entityId,
}: PenjualanPageProps) {
  return (
    <PosPage
      mode={mode}
      entityId={entityId}
    />
  );
}