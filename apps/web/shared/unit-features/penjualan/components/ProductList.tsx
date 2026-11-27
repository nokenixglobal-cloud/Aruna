//======================================================
// apps\web\shared\unit-features\penjualan\components\ProductList.tsx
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

interface ProductListProps {
  products: Product[];
  onSelectProduct: (
    product: Product,
  ) => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function ProductList({
  products,
  onSelectProduct,
}: ProductListProps) {

  return (
    <div className="space-y-2">

      {products.map((product) => {

        const baseUnit =
          product.units?.find(
            (unit) =>
              unit.is_base,
          ) ??
          product.units?.[0];

        return (
          <div
            key={product.id}
            tabIndex={0}
            onDoubleClick={() =>
              onSelectProduct(
                product,
              )
            }
            onKeyDown={(event) => {

              if (
                event.key ===
                "Enter"
              ) {

                onSelectProduct(
                  product,
                );

              }

            }}
            className="
              flex
              cursor-pointer
              items-center
              justify-between
              rounded-lg
              border
              px-3
              py-2
              transition
              hover:bg-teal-50
              focus:outline-none
              focus:ring-2
              focus:ring-teal-400
            "
          >
            <div
              className="
                flex
                w-full
                min-w-0
                items-center
                gap-3
                text-sm
              "
            >

              {/* NAME */}

              <span
                className="
                  truncate
                  font-medium
                "
              >
                {product.name}
              </span>

              <span className="text-slate-400">
                ||
              </span>

              {/* UNIT */}

              <span
                className="
                  whitespace-nowrap
                  text-xs
                  text-slate-500
                "
              >
                {baseUnit?.name ??
                  product.unit}
              </span>

              <span className="text-slate-400">
                ||
              </span>

              {/* PRICE */}

              <span
                className="
                  whitespace-nowrap
                  font-semibold
                  text-teal-600
                "
              >
                {formatRupiah(
                  product.price,
                )}
              </span>

              {/* STOCK */}

              <span
                className="
                  ml-auto
                  whitespace-nowrap
                  text-xs
                  text-slate-500
                "
              >
                Stok:{" "}
                {product.stock ?? 0}{" "}
                {baseUnit?.name ??
                  product.unit}
              </span>

            </div>
          </div>
        );

      })}

    </div>
  );

}