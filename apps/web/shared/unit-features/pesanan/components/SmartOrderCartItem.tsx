//===============================================================
// apps\web\shared\unit-features\pesanan\components\SmartOrderCartItem.tsx
//===============================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";

import {
  formatRupiah,
} from "@/lib/order-engine";

import type {
  CartItem,
  ExtendedProduct,
} from "./SmartOrderBuilder";

// =====================================================
// PROPS
// =====================================================

export type SmartOrderCartItemProps = {
  item: CartItem;

  product?: ExtendedProduct;

  onEdit: (
    item: CartItem,
  ) => void;

  onRemove: (
    id: string,
  ) => void;

  renderMeta: (
    meta:
      | Record<string, any>
      | null
      | undefined,
    product: ExtendedProduct,
  ) => string;
};

// =====================================================
// COMPONENT
// =====================================================

export default function SmartOrderCartItem({
  item,
  product,
  onEdit,
  onRemove,
  renderMeta,
}: SmartOrderCartItemProps) {
  return (
    <div
      className="
        flex
        cursor-pointer
        items-center
        justify-between
        rounded-xl
        border
        p-3
        transition
        hover:bg-[var(--surface-soft)]
      "
      onDoubleClick={() =>
        onEdit(item)
      }
    >
      {/* =================================================
          DATA
      ================================================= */}

      <div
        className="
          min-w-0
          flex-1
        "
      >
        <div
          className="
            truncate
            font-medium
            text-[var(--fg)]
          "
        >
          {item.name}
        </div>

        <div
          className="
            text-xs
            text-[var(--text-soft)]
          "
        >
          {renderMeta(
            item.meta,
            product ||
              ({} as ExtendedProduct),
          )}
        </div>
      </div>

      {/* =================================================
          ACTION + PRICE
      ================================================= */}

      <div
        className="
          ml-3
          flex
          items-center
          gap-3
        "
      >
        <div
          className="
            whitespace-nowrap
            font-semibold
            text-teal-600
          "
        >
          {formatRupiah(
            item.price,
          )}
        </div>

        <ActionButton
          variant="ghost"
          className="
            text-xs
            text-red-500
          "
          onClick={(event) => {
            event.stopPropagation();
            onRemove(item.id);
          }}
        >
          Hapus
        </ActionButton>
      </div>
    </div>
  );
}
