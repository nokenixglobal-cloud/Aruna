//=================================================================================
// apps\web\shared\unit-features\products\ProductsMaster\components\ProductGrid.tsx
//=================================================================================

"use client";

import ProductMasterCard from "./ProductMasterCard";

import type { ProductItem } from "../types/product.types";

interface ProductGridProps {
  products: ProductItem[];
  basePath: string;
  onPublish: (product: ProductItem) => void;
  onToggleActive: (product: ProductItem) => void;
  onDelete: (product: ProductItem) => void;
}

export default function ProductGrid({
  products,
  basePath,
  onPublish,
  onToggleActive,
  onDelete,
}: ProductGridProps) {
  return (
    <div
      className="
        grid
        grid-cols-2
        gap-4
        sm:grid-cols-3
        md:grid-cols-4
        lg:grid-cols-5
        xl:grid-cols-5
      "
    >
      {products.map((product) => (
        <ProductMasterCard
          key={product.id}
          product={product}
          basePath={basePath}
          onPublish={onPublish}
          onToggleActive={onToggleActive}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}