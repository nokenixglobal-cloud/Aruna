//====================================================================================
// apps\web\shared\unit-features\products\ProductsMaster\components\ProductsResultHeader.tsx
//====================================================================================

"use client";

interface ProductsResultHeaderProps {
  count: number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export default function ProductsResultHeader({
  count,
  hasActiveFilters,
  onClearFilters,
}: ProductsResultHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-1">
      <div>
        <p className="text-sm font-semibold text-[var(--fg)]">
          {count} Produk
        </p>

        <p className="mt-0.5 text-xs text-[var(--text-soft)]">
          {hasActiveFilters
            ? "Menampilkan hasil sesuai filter."
            : "Menampilkan seluruh produk."}
        </p>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="
            text-xs
            font-medium
            text-[var(--brand-primary)]
            hover:underline
          "
        >
          Bersihkan filter
        </button>
      )}
    </div>
  );
}

