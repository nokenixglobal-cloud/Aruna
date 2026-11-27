//======================================================
// apps/web/app/admin/marketplace/brands/page.tsx
//======================================================

"use client";

import {
  Brands,
} from "@/shared/unit-features/brands";

export default function AdminMarketplaceBrands() {
  return (
    <Brands
      mode="SYSTEM"
      showBackButton
      onBack={() =>
        window.history.back()
      }
    />
  );
}