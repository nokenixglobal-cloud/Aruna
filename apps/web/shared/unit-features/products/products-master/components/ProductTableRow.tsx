//====================================================================================
// apps\web\shared\unit-features\products\ProductsMaster\components\ProductTableRow.tsx
//====================================================================================

"use client";

import {
  Boxes,
  Eye,
  Globe,
  Layers,
  Package,
  Pencil,
  Plus,
  Power,
  Trash2,
} from "lucide-react";

import { useRouter } from "next/navigation";
import React from "react";

import IconAction from "@/components/ui/buttons/IconAction";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import SmartImage from "@/components/ui/common/SmartImage";

import type { ProductItem } from "../types/product.types";

import {
  formatRupiah,
  getProductStock,
  getWarehouseMap,
  isProductDraft,
} from "../utils/product.utils";

import ProductVariantRows from "./ProductVariantRows";

interface ProductTableRowProps {
  product: ProductItem;
  basePath: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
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

export default function ProductTableRow({
  product,
  basePath,
  isExpanded,
  onToggleExpand,
  onPublish,
  onToggleActive,
  onDelete,
  onToggleVariantActive,
  onDeleteVariant,
}: ProductTableRowProps) {
  const router = useRouter();

  const isVariant =
    product.price_mode === "VARIANT";

  const inactive =
    product.is_active === false;

  const isDraft =
    isProductDraft(product);

  const hasActiveVariantPromo = Boolean(product.variants?.some((variant) => {
    const start = new Date(String(variant.discount_start_at ?? "")).getTime();
    const end = new Date(String(variant.discount_end_at ?? "")).getTime();
    return Number(variant.discount_price) > 0 && Number(variant.discount_price) < Number(variant.price ?? 0) && Number.isFinite(start) && Number.isFinite(end) && Date.now() >= start && Date.now() < end;
  }));

  const totalStock =
    getProductStock(product);

  const warehouseMap =
    getWarehouseMap(product);

  const baseUnit = isVariant
    ? product.variants?.[0]?.units?.find(
        (unit) => unit.is_base,
      )
    : product.units?.find(
        (unit) => unit.is_base,
      );
  
  const variantPrices =
    product.variants
      ?.flatMap((variant) => {
        const unitPrices =
          variant.units
            ?.map((unit) =>
              Number(unit.price || 0),
            )
            .filter(
              (price) =>
                price > 0,
            ) || [];

        return unitPrices.length
          ? unitPrices
          : Number(
              variant.price || 0,
            );
      })
      .filter(
        (price) =>
          price > 0,
      ) || [];

  const priceLabel =
    isVariant
      ? variantPrices.length
        ? `Rp ${Math.min(
            ...variantPrices,
          ).toLocaleString(
            "id-ID",
          )} – Rp ${Math.max(
            ...variantPrices,
          ).toLocaleString(
            "id-ID",
          )}`
        : "-"
      : product.price
        ? formatRupiah(
            Number(
              product.price,
            ),
          )
        : "-";

  /* =====================================================
     PRODUCT ACTIONS
  ===================================================== */

  const actions = [
    {
      label: "Preview",
      icon: <Eye size={16} />,
      onClick: () =>
        router.push(
          `${basePath}/products/${product.id}/preview`,
        ),
    },

    {
      label: "Edit Product",
      icon: <Pencil size={16} />,
      onClick: () =>
        router.push(
          `${basePath}/products/${product.id}/edit`,
        ),
    },

    ...(isVariant
      ? [
          {
            label: "Tambah Varian",
            icon: <Plus size={16} />,
            onClick: () =>
              router.push(
                `${basePath}/products/${product.id}/variants/create`,
              ),
          },
        ]
      : []),

    {
      label: product.is_published
        ? "Unpublish"
        : "Publish",
      icon: <Globe size={16} />,
      onClick: () =>
        onPublish(product),
    },

    {
      label: inactive
        ? "Aktifkan"
        : "Nonaktifkan",
      icon: <Power size={16} />,
      onClick: () =>
        onToggleActive(product),
    },

    {
      label: "Hapus",
      icon: <Trash2 size={16} />,
      danger: true,
      onClick: () =>
        onDelete(product),
    },
  ];

  return (
    <>
      <tr
        className="
          border-b
          border-[var(--border-soft)]
          transition-colors
          hover:bg-[var(--surface-soft)]
        "
      >
        <td className="px-4 py-4">
          <div className="flex items-center gap-3">
            {/* =================================================
                EXPAND VARIANT
            ================================================= */}

            {isVariant ? (
              <IconAction
                variant={
                  isExpanded
                    ? "chevron-down"
                    : "chevron-right"
                }
                size="sm"
                style="ghost"
                onClick={
                  onToggleExpand
                }
                title={
                  isExpanded
                    ? "Tutup varian"
                    : "Lihat varian"
                }
                className="
                  h-8
                  w-8
                  shrink-0
                  rounded-lg
                "
              />
            ) : (
              <div className="w-8 shrink-0" />
            )}

            {/* =================================================
                PRODUCT ACTION MENU
            ================================================= */}

            <div className="shrink-0">
              <RowActionMenu
                actions={actions}
              />
            </div>

            {/* =================================================
                PRODUCT IMAGE
            ================================================= */}

            <div
              className="
                h-12
                w-12
                shrink-0
                overflow-hidden
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
              "
            >
              {product.image_url ? (
                <SmartImage
                  src={
                    product.image_url
                  }
                  alt={
                    product.name
                  }
                  className="
                    h-full
                    w-full
                    object-cover
                  "
                />
              ) : (
                <div
                  className="
                    flex
                    h-full
                    w-full
                    items-center
                    justify-center
                    text-[var(--text-soft)]
                  "
                >
                  <Package
                    size={19}
                  />
                </div>
              )}
            </div>

            {/* =================================================
                PRODUCT INFO
            ================================================= */}

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`
                    truncate
                    font-semibold
                    ${
                      inactive
                        ? "text-[var(--text-soft)]"
                        : "text-[var(--fg)]"
                    }
                  `}
                >
                  {product.name}
                </span>

                {isDraft && (
                  <span
                    className="
                      inline-flex
                      shrink-0
                      items-center
                      gap-1
                      rounded-full
                      bg-amber-100
                      px-2
                      py-0.5
                      text-[9px]
                      font-semibold
                      text-amber-700
                      dark:bg-amber-900/30
                      dark:text-amber-300
                    "
                  >
                    Draft
                  </span>
                )}
                {hasActiveVariantPromo && <span className="inline-flex shrink-0 rounded-full bg-gradient-to-r from-rose-600 to-orange-500 px-2 py-0.5 text-[9px] font-bold text-white shadow-sm">PROMO VARIANT</span>}
              </div>

{!isVariant &&
  product.units &&
  product.units.filter(
    (unit) => !unit.is_base,
  ).length > 0 && (
    <div
      className="
        mt-1
        flex
        flex-wrap
        gap-x-2
        gap-y-1
        text-[10px]
        text-[var(--text-soft)]
      "
    >
      {product.units
        .filter(
          (unit) => !unit.is_base,
        )
        .map(
          (
            unit,
            index,
          ) => (
            <React.Fragment
              key={`${unit.unit_id || unit.id || unit.name}-${index}`}
            >
              <span>
                {unit.name}:{" "}
                <span
                  className="
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  {formatRupiah(
                    Number(
                      unit.price || 0,
                    ),
                  )}
                </span>
              </span>

              {index <
                product.units!.filter(
                  (unit) =>
                    !unit.is_base,
                ).length -
                  1 && (
                <span className="opacity-30">
                  •
                </span>
              )}
            </React.Fragment>
          ),
        )}
    </div>
  )}

              <div
                className="
                  mt-1
                  flex
                  items-center
                  gap-2
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                <span>
                  {product.is_published
                    ? "Published"
                    : "Internal"}
                </span>

                <span className="opacity-30">
                  •
                </span>

                <span>
                  {isVariant
                    ? `${
                        product.variants
                          ?.length ||
                        0
                      } varian`
                    : "Simple"}
                </span>
              </div>
            </div>
          </div>
        </td>

        {/* =====================================================
            TYPE
        ===================================================== */}

        <td className="px-4 py-4">
          <span
            className="
              inline-flex
              items-center
              gap-1.5
              rounded-full
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-2.5
              py-1
              text-[10px]
              font-semibold
              text-[var(--text-soft)]
            "
          >
            {isVariant ? (
              <>
                <Layers
                  size={11}
                />
                Varian
              </>
            ) : (
              <>
                <Boxes
                  size={11}
                />
                Simple
              </>
            )}
          </span>
        </td>

        {/* =====================================================
            UNIT
        ===================================================== */}

        <td className="px-4 py-4">
          <span
            className="
              text-xs
              text-[var(--text-soft)]
            "
          >
            {baseUnit?.name || "-"}
          </span>
        </td>

        {/* =====================================================
            PRICE
        ===================================================== */}

        <td className="px-4 py-4">
          <span
            className={`
              block
              max-w-[180px]
              text-right
              text-xs
              font-semibold
              tabular-nums
              ${
                isDraft
                  ? "text-[var(--text-soft)]"
                  : "text-[var(--brand-primary)]"
              }
            `}
          >
            {priceLabel}
          </span>
        </td>

        {/* =====================================================
            STOCK
        ===================================================== */}

        <td className="px-4 py-4">
          <span
            className={`
              text-xs
              font-semibold
              tabular-nums
              ${
                totalStock <=
                Number(
                  product.min_stock ||
                    0,
                )
                  ? "text-red-500"
                  : "text-[var(--fg)]"
              }
            `}
          >
            {totalStock.toLocaleString(
              "id-ID",
            )}
          </span>
        </td>

        {/* =====================================================
            WAREHOUSE
        ===================================================== */}

        <td className="px-4 py-4">
          {Object.keys(
            warehouseMap,
          ).length ? (
            <div className="space-y-1">
              {Object.entries(warehouseMap).map(
                ([warehouse], index) => (
                  <div
                    key={`${warehouse}-${index}`}
                    className="
                      text-[10px]
                      text-[var(--text-soft)]
                    "
                  >
                    <span className="truncate">
                      {warehouse}
                    </span>
                  </div>
                ),
              )}
            </div>
          ) : (
            <span
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              -
            </span>
          )}
        </td>
      </tr>

      {/* =====================================================
          VARIANT ROWS
      ===================================================== */}

      {isExpanded &&
        isVariant && (
          <ProductVariantRows
            variants={product.variants || []}
            basePath={basePath}
            productId={product.id}
            onToggleActive={(variant) => {
              if (!variant.id) return;

              onToggleVariantActive(
                product,
                variant.id,
              );
            }}
            onDelete={(variant) => {
              if (!variant.id) return;

              onDeleteVariant(
                product,
                variant.id,
              );
            }}
          />
        )}
    </>
  );
}

