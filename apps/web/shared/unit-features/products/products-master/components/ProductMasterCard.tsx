//=================================================================================
// apps\web\shared\unit-features\products\products-master\components\ProductMasterCard.tsx
//=================================================================================

"use client";

import {
  Eye,
  Globe2,
  Layers3,
  Package,
  Pencil,
  Power,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";

import SmartImage from "@/components/ui/common/SmartImage";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

import {
  formatRupiah,
  getProductPriceLabel,
  getProductStock,
  isProductDraft,
  getProductCardStatus,
} from "../utils/product.utils";

import type { ProductItem } from "../types/product.types";

interface ProductMasterCardProps {
  product: ProductItem;
  basePath: string;
  onPublish: (product: ProductItem) => void;
  onToggleActive: (product: ProductItem) => void;
  onDelete: (product: ProductItem) => void;
}

export default function ProductMasterCard({
  product,
  basePath,
  onPublish,
  onToggleActive,
  onDelete,
}: ProductMasterCardProps) {
  const router = useRouter();

  const isVariant = product.price_mode === "VARIANT";
  const isDraft = isProductDraft(product);

  // ---------------------------------------------------------------------------
  // BASE UNIT
  // ---------------------------------------------------------------------------

  const baseUnit = isVariant
    ? product.variants?.[0]?.units?.find(
        (unit) => unit.is_base
      )
    : product.units?.find(
        (unit) => unit.is_base
      );

  // ---------------------------------------------------------------------------
  // CONVERSION UNITS
  // ---------------------------------------------------------------------------

  const conversionUnits = isVariant
    ? product.variants?.[0]?.units?.filter(
        (unit) =>
          !unit.is_base &&
          Number(unit.price || 0) > 0
      ) || []
    : product.units?.filter(
        (unit) =>
          !unit.is_base &&
          Number(unit.price || 0) > 0
      ) || [];

  // ---------------------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------------------

  const totalStock =
    getProductStock(product);

  const priceLabel =
    getProductPriceLabel(product);

  const variantCount =
    product.variants?.length || 0;

  // ---------------------------------------------------------------------------
  // ROUTES
  // ---------------------------------------------------------------------------

  const productPath =
    `${basePath}/${product.id}`;

  const handlePreview = () => {
    router.push(productPath);
  };

  const handleEdit = () => {
    router.push(
      `${productPath}/edit`
    );
  };

  const handleManageVariants = () => {
    router.push(
      `${productPath}/variants`
    );
  };

  // ---------------------------------------------------------------------------
  // STATUS
  // ---------------------------------------------------------------------------

  const status =
    getProductCardStatus(product);

  // ---------------------------------------------------------------------------
  // ACTIONS
  // ---------------------------------------------------------------------------

  const actions = [
    {
      label: "Preview",
      icon: <Eye size={16} />,
      onClick: handlePreview,
    },

    {
      label: "Edit Product",
      icon: <Pencil size={16} />,
      onClick: handleEdit,
    },

    ...(isVariant
      ? [
          {
            label: "Kelola Varian",
            icon: <Layers3 size={16} />,
            onClick:
              handleManageVariants,
          },
        ]
      : []),

    {
      label: product.is_published
        ? "Unpublish"
        : "Publish",
      icon: <Globe2 size={16} />,
      onClick: () =>
        onPublish(product),
    },

    {
      label: product.is_active
        ? "Nonaktifkan"
        : "Aktifkan",
      icon: <Power size={16} />,
      onClick: () =>
        onToggleActive(product),
    },

    {
      label: "Hapus",
      icon: <Trash2 size={16} />,
      onClick: () =>
        onDelete(product),
      danger: true,
    },
  ];

  return (
    <article
      className="
        group
        relative
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border)]
        bg-[var(--surface)]
        shadow-[0_1px_2px_rgba(15,23,42,0.03)]
        transition-all
        duration-300
        ease-out
        hover:-translate-y-0.5
        hover:border-[var(--border-strong)]
        hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)]
      "
    >
      {/* =========================================================================
          PRODUCT IMAGE
      ========================================================================= */}

      <div
        className="
          relative
          aspect-square
          overflow-hidden
          bg-[var(--surface-soft)]
        "
      >
        <SmartImage
          src={product.image_url}
          alt={product.name}
          sizes="
            (max-width: 640px) 50vw,
            (max-width: 1024px) 33vw,
            (max-width: 1280px) 25vw,
            20vw
          "
          className={`
            h-full
            w-full
            object-cover
            transition-transform
            duration-700
            ease-out
            group-hover:scale-[1.025]
            ${isDraft ? "grayscale-[0.18]" : ""}
          `}
          fallback={
            <div
              className="
                flex
                h-full
                w-full
                items-center
                justify-center
                bg-[radial-gradient(circle_at_center,var(--surface),var(--surface-soft))]
              "
            >
              <div
                className="
                  flex
                  h-16
                  w-16
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-[var(--border)]
                  bg-[var(--surface)]
                  text-[var(--text-soft)]
                  shadow-sm
                "
              >
                <Package
                  size={27}
                  strokeWidth={1.5}
                />
              </div>
            </div>
          }
        />

        {/* -----------------------------------------------------------------------
            IMAGE TOP FADE
        ----------------------------------------------------------------------- */}

        <div
          className="
            pointer-events-none
            absolute
            inset-x-0
            top-0
            h-24
            bg-gradient-to-b
            from-black/25
            via-black/5
            to-transparent
          "
        />

        {/* -----------------------------------------------------------------------
            PRODUCT TYPE
        ----------------------------------------------------------------------- */}

        <div
          className="
            absolute
            left-3
            top-3
          "
        >
          <span
            className="
              inline-flex
              items-center
              gap-1.5
              rounded-full
              border
              border-white/20
              bg-black/40
              px-2.5
              py-1
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.08em]
              text-white
              shadow-sm
              backdrop-blur-md
            "
          >
            {isVariant ? (
              <Layers3
                size={10}
                strokeWidth={2}
              />
            ) : (
              <Package
                size={10}
                strokeWidth={2}
              />
            )}

            {isVariant
              ? "Variant"
              : "Simple"}
          </span>
        </div>

        {/* -----------------------------------------------------------------------
            STATUS
        ----------------------------------------------------------------------- */}

        <div
          className="
            absolute
            right-3
            top-3
          "
        >
          <StatusPill
            status={status}
            size="xs"
            variant="soft"
          />
        </div>

        {/* -----------------------------------------------------------------------
            ACTION MENU
        ----------------------------------------------------------------------- */}

        <div
          className="
            absolute
            bottom-3
            right-3
          "
        >
          <div
            className="
              rounded-xl
              bg-[var(--surface)]/90
              shadow-lg
              backdrop-blur-md
            "
          >
            <RowActionMenu
              actions={actions}
            />
          </div>
        </div>
      </div>

      {/* =========================================================================
          PRODUCT CONTENT
      ========================================================================= */}

      <div
        className="
          px-4
          pb-4
          pt-3.5
        "
      >
        {/* -----------------------------------------------------------------------
            PRODUCT NAME
        ----------------------------------------------------------------------- */}

        <h3
          title={product.name}
          className="
            line-clamp-2
            min-h-[2.5rem]
            text-[13px]
            font-semibold
            leading-5
            tracking-[-0.012em]
            text-[var(--fg)]
            transition-colors
            duration-200
            group-hover:text-[var(--primary)]
          "
        >
          {product.name}
        </h3>

        {/* -----------------------------------------------------------------------
            PRIMARY PRICE
        ----------------------------------------------------------------------- */}

        <div
          className="
            mt-2.5
            flex
            items-baseline
            gap-2
          "
        >
          <span
            className="
              text-[18px]
              font-bold
              leading-6
              tracking-[-0.03em]
              text-[var(--fg)]
            "
          >
            {priceLabel}
          </span>

          {baseUnit?.name && (
            <span
              className="
                min-w-0
                truncate
                text-[10px]
                font-medium
                text-[var(--text-soft)]
              "
            >
              / {baseUnit.name}
            </span>
          )}
        </div>

        {/* -----------------------------------------------------------------------
            CONVERSION PRICES
        ----------------------------------------------------------------------- */}

        {conversionUnits.length > 0 && (
          <div
            className="
              mt-2.5
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-3
              py-2
            "
          >
            <div
              className="
                space-y-1.5
              "
            >
              {conversionUnits
                .slice(0, 2)
                .map((unit) => (
                  <div
                    key={unit.unit_id}
                    className="
                      flex
                      items-center
                      justify-between
                      gap-3
                    "
                  >
                    <span
                      className="
                        min-w-0
                        truncate
                        text-[10px]
                        font-medium
                        text-[var(--text-soft)]
                      "
                    >
                      {unit.name}
                    </span>

                    <span
                      className="
                        shrink-0
                        text-[10px]
                        font-semibold
                        tabular-nums
                        text-[var(--fg-muted)]
                      "
                    >
                      {formatRupiah(
                        Number(
                          unit.price || 0
                        )
                      )}
                    </span>
                  </div>
                ))}

              {conversionUnits.length >
                2 && (
                <div
                  className="
                    pt-0.5
                    text-[9px]
                    font-medium
                    text-[var(--text-soft)]
                  "
                >
                  +{conversionUnits.length - 2}{" "}
                  unit lainnya
                </div>
              )}
            </div>
          </div>
        )}

        {/* -----------------------------------------------------------------------
            OPERATIONAL SUMMARY
        ----------------------------------------------------------------------- */}

        <div
          className="
            mt-3.5
            flex
            items-center
            justify-between
            gap-4
            border-t
            border-[var(--border)]
            pt-3
          "
        >
          {/* Stock */}

          <div className="min-w-0">
            <div
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.08em]
                text-[var(--text-soft)]
              "
            >
              Stok
            </div>

            <div
              className="
                mt-0.5
                text-[13px]
                font-semibold
                leading-5
                tabular-nums
                text-[var(--fg)]
              "
            >
              {totalStock.toLocaleString(
                "id-ID"
              )}
            </div>
          </div>

          {/* Variant */}

          {isVariant ? (
            <div
              className="
                min-w-0
                text-right
              "
            >
              <div
                className="
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.08em]
                  text-[var(--text-soft)]
                "
              >
                Varian
              </div>

              <div
                className="
                  mt-0.5
                  text-[11px]
                  font-semibold
                  text-[var(--fg-muted)]
                "
              >
                {variantCount}
              </div>
            </div>
          ) : (
            <div
              className="
                min-w-0
                text-right
              "
            >
              <div
                className="
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.08em]
                  text-[var(--text-soft)]
                "
              >
                Unit
              </div>

              <div
                title={
                  baseUnit?.name || "-"
                }
                className="
                  mt-0.5
                  max-w-[110px]
                  truncate
                  text-[11px]
                  font-semibold
                  text-[var(--fg-muted)]
                "
              >
                {baseUnit?.name || "-"}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

