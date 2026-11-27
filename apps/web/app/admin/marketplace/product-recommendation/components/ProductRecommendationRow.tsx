// ======================================================
// apps\web\app\admin\marketplace\product-recommendation\components\ProductRecommendationRow.tsx
// ======================================================

"use client";

import {
  ListOrdered,
  Pencil,
  Power,
  Sparkles,
  Trash2,
} from "lucide-react";

import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

import type {
  ProductRecommendation,
} from "../types/ProductRecommendation.types";

// =====================================================
// TYPES
// =====================================================

type ProductRecommendationRowProps = {
  item: ProductRecommendation;
  index: number;

  onEdit: (
    item: ProductRecommendation,
  ) => void;

  onToggle: (
    id: string,
  ) => void;

  onDelete: (
    id: string,
  ) => void;
};

// =====================================================
// LABEL
// =====================================================

const getTypeLabel = (
  type: ProductRecommendation["recommendation_type"],
) => {
  switch (type) {
    case "SIMILAR":
      return "Produk Serupa";

    case "BEST_SELLING":
      return "Terlaris";

    case "POPULAR":
      return "Populer";

    case "NEWEST":
      return "Terbaru";

    case "PROMO":
      return "Promo";

    case "ADMIN_PICK":
      return "Pilihan Admin";

    default:
      return type;
  }
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductRecommendationRow({
  item,
  index,
  onEdit,
  onToggle,
  onDelete,
}: ProductRecommendationRowProps) {
  const itemCount =
    item.items?.length ?? 0;

  return (
    <div
      className="
        group
        flex
        min-h-12
        items-center
        gap-3
        rounded-xl
        border
        border-transparent
        px-2
        py-2
        transition-all
        duration-150
        hover:border-[var(--border-soft)]
        hover:bg-[var(--surface-soft)]
      "
    >
      {/* =================================================
          INDEX
      ================================================= */}

      <span
        className="
          w-6
          shrink-0
          text-right
          font-mono
          text-[10px]
          font-semibold
          text-[var(--text-soft)]
        "
      >
        {index + 1}.
      </span>

      {/* =================================================
          ACTION MENU
      ================================================= */}

      <div className="shrink-0">
        <RowActionMenu
          actions={[
            {
              label: item.is_active
                ? "Nonaktifkan"
                : "Aktifkan",

              icon: <Power size={16} />,

              onClick: () =>
                onToggle(item.id),
            },

            {
              label: "Edit",

              icon: <Pencil size={16} />,

              onClick: () =>
                onEdit(item),
            },

            {
              label: "Hapus",

              icon: <Trash2 size={16} />,

              danger: true,

              onClick: () =>
                onDelete(item.id),
            },
          ]}
        />
      </div>

      {/* =================================================
          CONTENT
      ================================================= */}

      <div
        className="
          flex
          min-w-0
          flex-1
          flex-wrap
          items-center
          gap-x-3
          gap-y-1
        "
      >
        {/* NAME */}

        <span
          className="
            min-w-32
            truncate
            text-sm
            font-semibold
            text-[var(--fg)]
          "
          title={item.name}
        >
          {item.name}
        </span>

        {/* CODE */}

        <span
          className="
            shrink-0
            rounded-lg
            bg-[var(--surface-soft)]
            px-2
            py-1
            font-mono
            text-[10px]
            font-semibold
            text-[var(--primary)]
          "
          title="Kode"
        >
          {item.code || "-"}
        </span>

        {/* TYPE */}

        <span
          className="
            inline-flex
            shrink-0
            items-center
            gap-1
            rounded-lg
            bg-[var(--brand-primary-soft)]
            px-2
            py-1
            text-[10px]
            font-semibold
            text-[var(--primary)]
          "
        >
          {item.recommendation_type ===
            "ADMIN_PICK" && (
            <Sparkles size={11} />
          )}

          {getTypeLabel(
            item.recommendation_type,
          )}
        </span>

        {/* LIMIT */}

        <span
          className="
            inline-flex
            shrink-0
            items-center
            gap-1
            text-[10px]
            text-[var(--text-soft)]
          "
        >
          <ListOrdered size={11} />
          {item.item_limit} produk
        </span>

        {/* ADMIN PICK ITEMS */}

        {item.recommendation_type ===
          "ADMIN_PICK" && (
          <span
            className="
              shrink-0
              rounded-lg
              bg-[var(--surface-soft)]
              px-2
              py-1
              text-[10px]
              font-medium
              text-[var(--text-soft)]
            "
          >
            {itemCount} pilihan
          </span>
        )}

        {/* ORDER */}

        <span
          className="
            shrink-0
            text-[10px]
            text-[var(--text-soft)]
          "
        >
          Prioritas {item.sort_order}
        </span>
      </div>

      {/* =================================================
          STATUS
      ================================================= */}

      <div className="shrink-0">
        <StatusPill
          active={item.is_active}
        />
      </div>
    </div>
  );
}
