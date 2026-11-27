//===============================================================
// apps\web\shared\unit-features\pesanan\components\SmartOrderProductBuilder.tsx
//===============================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";

import DynamicCalculatorForm from "./DynamicCalculatorForm";

import {
  Package,
} from "lucide-react";

import type {
  ExtendedProduct,
  SmartOrderMode,
} from "./SmartOrderBuilder";

// =====================================================
// PROPS
// =====================================================

export type SmartOrderProductBuilderProps = {
  mode: SmartOrderMode;
  entityId: string;
  tenantId?: string | null;
  unitUuid?: string | null;
  selected: ExtendedProduct | null;
  values: Record<string, any>;
  result: {
    price?: number;
  } | null;

  editingItem: unknown | null;

  hasValidOwnership: boolean;

  onChange: (
    values: Record<string, any>,
  ) => void;

  onAdd: () => void;

  onCancel: () => void;

  formatPrice: (
    value: number,
  ) => string;

  validateProduct: (
    product: ExtendedProduct,
    values: Record<string, any>,
  ) => boolean;
};

// =====================================================
// COMPONENT
// =====================================================

export default function SmartOrderProductBuilder({
  mode,
  entityId,
  tenantId,
  unitUuid,
  selected,
  values,
  result,
  editingItem,
  hasValidOwnership,
  onChange,
  onAdd,
  onCancel,
  formatPrice,
  validateProduct,
}: SmartOrderProductBuilderProps) {
  // ===================================================
  // EMPTY STATE
  // ===================================================

  if (!selected) {
    return (
      <div
        className="
          flex
          min-h-40
          items-center
          justify-center
          rounded-2xl
          border
          border-dashed
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-6
          py-10
          text-center
          text-sm
          text-[var(--text-soft)]
        "
      >
        Pilih produk terlebih dahulu
      </div>
    );
  }

  // ===================================================
  // VALIDATION
  // ===================================================

  const isValid =
    hasValidOwnership &&
    Boolean(result) &&
    validateProduct(
      selected,
      {
        ...values,
        qty: Number(values.qty || 1),
      },
    );

  // ===================================================
  // PRODUCT META
  // ===================================================

  const productImage =
    selected.image;

  const productType =
    selected.type === "assembled"
      ? "Produk Rakitan"
      : "Produk";

  const productUnit =
    selected.unit || "UNIT";

  const productPrice =
    formatPrice(
      Number(selected.price || 0),
    );

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div
      className="
        flex
        flex-col
        gap-5
      "
    >
      {/* =================================================
          PRODUCT HEADER
      ================================================= */}

      <div
        className="
          overflow-hidden
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          shadow-sm
        "
      >
        <div
          className="
            flex
            items-center
            gap-4
            p-4
            sm:p-5
          "
        >
          {/* IMAGE */}

          <div
            className="
              relative
              h-20
              w-20
              shrink-0
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              shadow-sm
              sm:h-24
              sm:w-24
            "
          >
            {/* FALLBACK ICON */}

            <div
              className="
                absolute
                inset-0
                flex
                items-center
                justify-center
                bg-[var(--surface-soft)]
              "
            >
              <Package
                size={28}
                strokeWidth={1.7}
                className="
                  text-[var(--text-soft)]
                "
              />
            </div>

            {/* PRODUCT IMAGE */}

            {productImage && (
              <img
                src={productImage}
                alt={selected.name}
                className="
                  relative
                  z-10
                  h-full
                  w-full
                  object-cover
                  transition-transform
                  duration-300
                  hover:scale-105
                "
                onError={(event) => {
                  event.currentTarget.style.display =
                    "none";
                }}
              />
            )}

            {/* PRODUCT TYPE BADGE */}

            <div
              className="
                absolute
                bottom-1.5
                left-1.5
                z-20
                rounded-lg
                bg-black/65
                px-2
                py-1
                text-[10px]
                font-semibold
                text-white
                backdrop-blur-sm
              "
            >
              {productType}
            </div>
          </div>

          {/* PRODUCT INFO */}

          <div className="min-w-0 flex-1">
            <div
              className="
                truncate
                text-lg
                font-bold
                tracking-tight
                text-[var(--fg)]
                sm:text-xl
              "
              title={selected.name}
            >
              {selected.name}
            </div>

            <div
              className="
                mt-1.5
                flex
                flex-wrap
                items-center
                gap-x-2
                gap-y-1
                text-xs
                text-[var(--text-soft)]
              "
            >
              <span>
                {productType}
              </span>

              <span
                className="
                  text-[var(--border-soft)]
                "
              >
                •
              </span>

              <span>
                Satuan: {productUnit}
              </span>
            </div>

            <div
              className="
                mt-2
                text-sm
                font-bold
                text-emerald-600
              "
            >
              {productPrice}
            </div>

            {selected.description && (
              <div
                className="
                  mt-2
                  line-clamp-2
                  whitespace-pre-line
                  text-xs
                  leading-relaxed
                  text-[var(--text-soft)]
                "
              >
                {selected.description}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =================================================
          CALCULATOR
      ================================================= */}

      <div
        className="
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          p-4
          shadow-sm
          sm:p-5
        "
      >
        <DynamicCalculatorForm
          mode={mode}
          entityId={entityId}
          tenantId={tenantId}
          unitUuid={unitUuid}
          product={selected}
          values={values}
          onChange={onChange}
        />
      </div>

      {/* =================================================
          RESULT
      ================================================= */}

      {result && (
        <div
          className="
            overflow-hidden
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            shadow-sm
            sm:p-5
          "
        >
          <div
            className="
              flex
              items-center
              justify-between
              gap-4
            "
          >
            <div>
              <div
                className="
                  text-xs
                  font-medium
                  uppercase
                  tracking-wide
                  text-[var(--text-soft)]
                "
              >
                Total Pesanan
              </div>

              <div
                className="
                  mt-1
                  text-2xl
                  font-bold
                  tracking-tight
                  text-[var(--brand-primary)]
                  sm:text-3xl
                "
              >
                {formatPrice(
                  Number(
                    result.price || 0,
                  ),
                )}
              </div>
            </div>

            <div
              className="
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-3
                py-2
                text-right
                shadow-sm
              "
            >
              <div
                className="
                  text-[10px]
                  font-medium
                  uppercase
                  tracking-wide
                  text-[var(--text-soft)]
                "
              >
                Satuan
              </div>

              <div
                className="
                  mt-0.5
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                {productUnit}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================
          ACTION
      ================================================= */}

      <div
        className="
          flex
          flex-col-reverse
          gap-2
          border-t
          border-[var(--border-soft)]
          pt-4
          sm:flex-row
          sm:justify-end
        "
      >
        <ActionButton
          variant="ghost"
          onClick={onCancel}
        >
          Batal
        </ActionButton>

        <ActionButton
          onClick={onAdd}
          disabled={!isValid}
        >
          {editingItem
            ? "Perbarui Pesanan"
            : "Pesanan Baru"}
        </ActionButton>
      </div>
    </div>
  );
}
