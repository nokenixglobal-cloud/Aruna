//====================================================================================
// apps\web\shared\unit-features\products\ProductsMaster\components\ProductTable.tsx
//====================================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";

import type { ProductItem } from "../types/product.types";
import ProductTableRow from "./ProductTableRow";

interface ProductTableProps {
  products: ProductItem[];
  basePath: string;
  expandedRows: Record<string, boolean>;
  setExpandedRows: React.Dispatch<
    React.SetStateAction<Record<string, boolean>>
  >;

  onPublish: (product: ProductItem) => void;
  onToggleActive: (product: ProductItem) => void;
  onDelete: (product: ProductItem) => void;

  onToggleVariantActive: (
    product: ProductItem,
    variantId: string,
  ) => void;

  onDeleteVariant: (
    product: ProductItem,
    variantId: string,
  ) => void;
}

export default function ProductTable({
  products,
  basePath,
  expandedRows,
  setExpandedRows,
  onPublish,
  onToggleActive,
  onDelete,
  onToggleVariantActive,
  onDeleteVariant,
}: ProductTableProps) {
  const toggleExpanded = (productId: string) => {
    setExpandedRows((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  return (
    <GlassCard className="overflow-hidden rounded-3xl">
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[1050px] text-sm">
          <thead>
            <tr
              className="
                border-b
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
              "
            >
              <TableHead
                label="Produk"
                className="w-[35%]"
              />

              <TableHead
                label="Tipe"
                className="w-[10%]"
              />

              <TableHead
                label="Unit"
                className="w-[10%]"
              />

              <TableHead
                label="Harga"
                className="w-[13%]"
              />

              <TableHead
                label="Stok"
                className="w-[10%]"
              />

              <TableHead
                label="Gudang"
                className="w-[17%]"
              />
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <ProductTableRow
                key={product.id}
                product={product}
                basePath={basePath}
                isExpanded={!!expandedRows[product.id]}
                onToggleExpand={() =>
                  toggleExpanded(product.id)
                }
                onPublish={onPublish}
                onToggleActive={onToggleActive}
                onDelete={onDelete}
                onToggleVariantActive={
                  onToggleVariantActive
                }
                onDeleteVariant={
                  onDeleteVariant
                }
              />
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}

function TableHead({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  return (
    <th
      className={`
        px-4
        py-3
        text-[10px]
        font-semibold
        uppercase
        tracking-[0.08em]
        text-[var(--text-soft)]
        ${className}
      `}
    >
      {label}
    </th>
  );
}
