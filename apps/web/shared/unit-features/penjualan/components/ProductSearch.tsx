//======================================================
// apps\web\shared\unit-features\penjualan\components\ProductSearch.tsx
//======================================================

"use client";

import SearchInput from "@/components/ui/forms/SearchInput";

/* =====================================================
   PROPS
===================================================== */

interface ProductSearchProps {
  value: string;
  onChange: (
    value: string,
  ) => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function ProductSearch({
  value,
  onChange,
}: ProductSearchProps) {

  return (
    <SearchInput
      placeholder="Cari produk..."
      value={value}
      onChange={(value) =>
        onChange(
          String(value),
        )
      }
    />
  );

}