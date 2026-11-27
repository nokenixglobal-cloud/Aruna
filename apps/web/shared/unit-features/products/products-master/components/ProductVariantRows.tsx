//====================================================================================
// apps\web\shared\unit-features\products\ProductsMaster\components\ProductVariantRows.tsx
//====================================================================================

"use client";

import {
  Eye,
  Pencil,
  Power,
  Trash2,
} from "lucide-react";

import { useRouter } from "next/navigation";

import RowActionMenu from "@/components/ui/common/RowActionMenu";

import type { ProductVariant } from "../types/product.types";
import { formatRupiah } from "../utils/product.utils";

interface ProductVariantRowsProps {
  variants: ProductVariant[];
  basePath: string;
  productId?: string;
  onToggleActive: (variant: ProductVariant) => void;
  onDelete: (variant: ProductVariant) => void;
}

export default function ProductVariantRows({
  variants,
  basePath,
  productId,
  onToggleActive,
  onDelete,
}: ProductVariantRowsProps) {
  const router = useRouter();

  return (
    <>
      {variants.map((variant, index) => {
        const baseUnit = variant.units?.find(
          (unit) => unit.is_base,
        );

        const parts = (variant.name || "").split(
          " - ",
        );

        const attributes = [
          variant.attributes?.warna,
          variant.attributes?.ukuran,
          variant.attributes?.dimensi,
        ]
          .filter(Boolean)
          .join(" • ");

        const inactive =
          variant.is_active === false;
        const promoStart = new Date(String(variant.discount_start_at ?? "")).getTime();
        const promoEnd = new Date(String(variant.discount_end_at ?? "")).getTime();
        const promoActive = Number(variant.discount_price) > 0 && Number(variant.discount_price) < Number(baseUnit?.price ?? variant.price ?? 0) && Number.isFinite(promoStart) && Number.isFinite(promoEnd) && Date.now() >= promoStart && Date.now() < promoEnd;

        const conversionUnits =
          variant.units?.filter(
            (unit) => !unit.is_base,
          ) || [];

        const actions = [
          {
            label: "Preview",
            icon: <Eye size={16} />,
            onClick: () => {
              if (!productId || !variant.id) {
                return;
              }

              router.push(
                `${basePath}/products/${productId}/variants/${variant.id}`,
              );
            },
          },

          {
            label: "Edit Variant",
            icon: <Pencil size={16} />,
            onClick: () => {
              if (!productId || !variant.id) {
                return;
              }

              router.push(
                `${basePath}/products/${productId}/variants/${variant.id}/edit`,
              );
            },
          },

          {
            label: inactive
              ? "Aktifkan"
              : "Nonaktifkan",
            icon: <Power size={16} />,
            onClick: () =>
              onToggleActive(variant),
          },

          {
            label: "Hapus",
            icon: <Trash2 size={16} />,
            danger: true,
            onClick: () =>
              onDelete(variant),
          },
        ];

        return (
          <tr
            key={variant.id || index}
            className="
              border-b
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]/60
            "
          >
            {/* =================================================
                VARIANT INFO
            ================================================= */}
            <td className="px-4 py-3">
              <div className="flex items-start pl-12">
                {/* #1 */}
                <span className="mr-2 shrink-0 text-[11px] font-semibold text-[var(--text-soft)]">
                  #{index + 1}
                </span>

                {/* Row Action */}
                <div className="mr-2 shrink-0">
                  <RowActionMenu actions={actions} />
                </div>

                {/* Variant Content */}
                <div className="min-w-0 flex-1">
                  {/* Nama Variant + Attribute */}
                  <div className="flex items-center gap-2">
                    <span
                      className={`
                        truncate
                        text-xs
                        font-medium
                        ${
                          inactive
                            ? "text-[var(--text-soft)]"
                            : "text-[var(--fg)]"
                        }
                      `}
                    >
                      {parts[0] || variant.name || "-"}
                    </span>

                    {attributes && (
                      <>
                        <span className="shrink-0 text-[10px] text-[var(--text-soft)] opacity-50">
                          |
                        </span>

                        <span className="truncate text-[10px] text-[var(--text-soft)]">
                          {attributes}
                        </span>
                      </>
                    )}
                    {promoActive && <span className="shrink-0 rounded-full bg-rose-500 px-2 py-0.5 text-[9px] font-bold text-white shadow-sm">PROMO</span>}

                    {inactive && (
                      <span
                        className="
                          shrink-0
                          rounded-full
                          bg-red-100
                          px-2
                          py-0.5
                          text-[9px]
                          font-semibold
                          text-red-600
                          dark:bg-red-900/30
                          dark:text-red-300
                        "
                      >
                        Nonaktif
                      </span>
                    )}
                  </div>

                  {/* Multi Unit / Conversion */}
                  {conversionUnits.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                      {conversionUnits.map(
                        (unit, unitIndex) => (
                          <span
                            key={`${
                              unit.unit_id ||
                              unit.id ||
                              unit.name
                            }-${unitIndex}`}
                            className="text-[10px] text-[var(--text-soft)]"
                          >
                            {unit.name}:{" "}
                            <span className="font-semibold text-[var(--fg)]">
                              {formatRupiah(
                                Number(unit.price || 0),
                              )}
                            </span>
                          </span>
                        ),
                      )}
                    </div>
                  )}
                </div>
              </div>
            </td>

            {/* =================================================
                ATTRIBUTES
            ================================================= */}

            <td className="px-4 py-3">
              <span className="text-[10px] text-[var(--text-soft)]">
                {attributes || "-"}
              </span>
            </td>

            {/* =================================================
                BASE UNIT
            ================================================= */}

            <td className="px-4 py-3">
              <span className="text-[10px] text-[var(--text-soft)]">
                {baseUnit?.name || "-"}
              </span>
            </td>

            {/* =================================================
                PRICE
            ================================================= */}

            <td className="px-4 py-3 text-right">
              <span
                className={`
                  text-[10px]
                  font-semibold
                  tabular-nums
                  ${
                    inactive
                      ? "text-[var(--text-soft)]"
                      : "text-[var(--brand-primary)]"
                  }
                `}
              >
                {baseUnit
                  ? formatRupiah(
                      Number(
                        baseUnit.price || 0,
                      ),
                    )
                  : variant.price
                    ? formatRupiah(
                        Number(
                          variant.price,
                        ),
                      )
                    : "-"}
              </span>
            </td>

            {/* =================================================
                STOCK
            ================================================= */}

            <td className="px-4 py-3">
              <span className="text-[10px] font-semibold tabular-nums text-[var(--fg)]">
                {Number(
                  variant.stock || 0,
                ).toLocaleString("id-ID")}
              </span>
            </td>

            {/* =================================================
                WAREHOUSE
            ================================================= */}

            <td className="px-4 py-3">
              {variant.stocks?.length ? (
                <div className="space-y-1">
                  {variant.stocks.map(
                    (
                      stock,
                      stockIndex,
                    ) => (
                      <div
                        key={`${stock.warehouse_name}-${stockIndex}`}
                        className="text-[10px]"
                      >
                        <span className="truncate text-[var(--text-soft)]">
                          {stock.warehouse_name}
                        </span>
                      </div>
                    ),
                  )}
                </div>
              ) : (
                <span className="text-[10px] text-[var(--text-soft)]">
                  -
                </span>
              )}
            </td>
          </tr>
        );
      })}
    </>
  );
}

