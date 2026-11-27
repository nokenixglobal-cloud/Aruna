// ======================================================
// apps/web/app/admin/marketplace/products-configuration/page.tsx
// ======================================================

"use client";

import ProductConfiguration from "@/shared/unit-features/product-configuration/ProductConfiguration";

export default function ProductsConfigurationPage() {
  return (
    <ProductConfiguration
      mode="SYSTEM"
      title="Konfigurasi Produk"
      subtitle="Kelola kategori dan jenis produk untuk marketplace"
      showHeader={true}
      showBackButton={false}
    />
  );
}

