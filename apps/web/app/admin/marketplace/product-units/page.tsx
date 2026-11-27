//======================================================
// apps/web/app/admin/marketplace/product-units/page.tsx
//======================================================

"use client";

import {
  ProductUnits,
} from "@/shared/unit-features/product-units";

export default function AdminMarketplaceProductUnits() {
  return (
    <ProductUnits
      mode="SYSTEM"
      showBackButton
      onBack={() => window.history.back()}
    />
  );
}