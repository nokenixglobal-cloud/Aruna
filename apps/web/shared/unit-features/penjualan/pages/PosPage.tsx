//======================================================
// apps\web\shared\unit-features\penjualan\pages\PosPage.tsx
//======================================================

"use client";

import PosLayout from "../layouts/PosLayout";
import usePenjualanProducts from "../hooks/usePenjualanProducts";
import type { PenjualanMode } from "./PenjualanPage";

//======================================================
// PROPS
//======================================================

interface PosPageProps {
  mode: PenjualanMode;
  entityId: string;
}

//======================================================
// PAGE
//======================================================

export default function PosPage({
  mode,
  entityId,
}: PosPageProps) {
  const {
    loading,
    products,
  } = usePenjualanProducts({
    mode,
    entityId,
  });

  //====================================================
  // LOADING
  //====================================================

  if (loading) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Memuat produk...
      </div>
    );
  }

  //====================================================
  // RENDER
  //====================================================

  return (
    <PosLayout
      mode={mode}
      entityId={entityId}
      products={products}
    />
  );
}