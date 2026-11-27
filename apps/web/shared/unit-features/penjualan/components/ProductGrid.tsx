//======================================================
// apps\web\shared\unit-features\penjualan\components\ProductGrid.tsx
//======================================================

"use client";

import type {
  Product,
} from "../types/product";

import {
  formatRupiah,
} from "../utils/currency";

/* =====================================================
   PROPS
===================================================== */

interface ProductGridProps {
  products: Product[];
  onSelectProduct: (
    product: Product,
  ) => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function ProductGrid({
  products,
  onSelectProduct,
}: ProductGridProps) {

  return (
    <div
      className="
        grid
        grid-cols-2
        md:grid-cols-3
        gap-3
      "
    >
      {products.map((product) => {

        const baseUnit =
          product.units?.find(
            (unit) =>
              unit.is_base,
          ) ??
          product.units?.[0];

        return (
          <button
            key={product.id}
            type="button"
            onClick={() =>
              onSelectProduct(
                product,
              )
            }
            className="
              relative
              rounded-xl
              border
              p-2
              text-left
              transition
              hover:scale-[1.02]
              hover:border-teal-500
              hover:shadow-md
            "
          >
            {/* IMAGE */}

            <div
              className="
                aspect-[4/3]
                overflow-hidden
                rounded-lg
                bg-muted
              "
            >
              <img
                src={
                  product.image_url ||
                  "/no-image.png"
                }
                alt={product.name}
                className="
                  h-full
                  w-full
                  object-cover
                "
              />
            </div>

            {/* NAME */}

            <div
              className="
                mt-2
                line-clamp-2
                text-sm
                font-semibold
              "
            >
              {product.name}
            </div>

            {/* PRICE */}

            <div
              className="
                mt-1
                text-xs
                text-muted-foreground
              "
            >
              {formatRupiah(
                baseUnit?.price ??
                product.price,
              )}
            </div>

            {/* STOCK */}

            <div
              className="
                mt-1
                text-[11px]
                text-muted-foreground
              "
            >
              Stok:{" "}
              {product.stock ?? 0}{" "}
              {baseUnit?.name ??
                product.unit}
            </div>

            {/* WAREHOUSE */}

            <div
              className="
                text-[11px]
                text-muted-foreground
              "
            >
              {product.warehouse ??
                "-"}
            </div>
          </button>
        );

      })}
    </div>
  );

}