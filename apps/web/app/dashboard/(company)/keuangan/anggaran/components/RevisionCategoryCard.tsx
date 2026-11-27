//===================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\RevisionCategoryCard.tsx
//===================================================================

"use client";

import { useState } from "react";

import IconAction from "@/components/ui/buttons/IconAction";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import RevisionItemRow, {
  RevisionItemRowData,
} from "./RevisionItemRow";

/* =====================================================
   TYPES
===================================================== */

export interface RevisionCategoryData {
  categoryId: string;
  categoryName: string;
	description: string;
  items: RevisionItemRowData[];
}

interface RevisionCategoryCardProps {
  category: RevisionCategoryData;
  index?: number;

  onRemove: () => void;

  onItemChange: (
    itemId: string,
    patch: Partial<{
      nominal: number;
      note: string;
    }>,
  ) => void;

  parseNumber: (
    value: string,
  ) => number;

  formatRupiah: (
    value: number,
  ) => string;

  /**
   * Jika diisi, hanya item ini yang aktif diedit.
   * Jika undefined, semua item tetap aktif.
   */
  editableItemId?: string;
  readOnly?: boolean;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function RevisionCategoryCard({
  category,
  index,
  onRemove,
  onItemChange,
  parseNumber,
  formatRupiah,
  editableItemId,
  readOnly = false,
}: RevisionCategoryCardProps) {
  const [open, setOpen] =
    useState(true);

  const subtotal =
    category.items.reduce(
      (sum, item) =>
        sum +
        Number(item.nominal || 0),
      0,
    );

  return (
    <div
      className="
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
      "
    >
      {/* =================================================
          CATEGORY HEADER
      ================================================= */}

      <div
        className="
          flex
          min-h-[58px]
          items-center
          justify-between
          gap-4
          px-4
          py-3
        "
      >
        {/* =================================================
            LEFT
        ================================================= */}

        <div
          className="
            flex
            min-w-0
            flex-1
            items-center
          "
        >
          {/* CHEVRON */}

          <IconAction
            variant={
              open
                ? "chevron-down"
                : "chevron-right"
            }
            style="ghost"
            size="sm"
            onClick={() =>
              setOpen(
                (value) => !value,
              )
            }
            title={
              open
                ? "Tutup kategori"
                : "Buka kategori"
            }
            className="
              mr-1
              shrink-0
              rounded-xl
              text-[var(--text-soft)]
              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--primary)]
            "
          />

          {/* NUMBER */}

          {typeof index === "number" && (
            <span
              className="
                mr-1.5
                w-5
                shrink-0
                text-right
                text-[10px]
                font-semibold
                text-[var(--text-soft)]
              "
            >
              {index + 1}.
            </span>
          )}

          {/* ROW ACTION [...] */}

          {!readOnly && <RowActionMenu
            actions={[
              {
                label: "Hapus Kategori",
                danger: true,
                onClick: onRemove,
              },
            ]}
          />}

 {/* =================================================
    CATEGORY INFO
================================================= */}

<div
  className="
    min-w-0
    flex-1
  "
>
  <div
    className="
      flex
      min-w-0
      items-center
    "
  >
    {/* CATEGORY NAME */}

    <p
      className="
        min-w-0
        shrink-0
        truncate
        text-sm
        font-bold
        text-[var(--fg)]
      "
      title={category.categoryName}
    >
      {category.categoryName}
    </p>

    {/* PEMISAH */}

    <span
      className="
        mx-3
        shrink-0
        text-xs
        text-[var(--border-soft)]
      "
    >
      |
    </span>

    {/* DESCRIPTION CATEGORY */}

    <p
      className="
        min-w-0
        truncate
        text-xs
        text-[var(--text-soft)]
      "
      title={category.description}
    >
      {category.description || "-"}
    </p>
  </div>

  {/* JUMLAH TYPE */}

  <p
    className="
      mt-1
      text-[9px]
      font-medium
      text-[var(--text-soft)]
    "
  >
    {category.items.length} jenis pengeluaran
  </p>
</div>
        </div>

        {/* =================================================
            RIGHT — TOTAL
        ================================================= */}

        <div
          className="
            shrink-0
            text-right
          "
        >
          <p
            className="
              text-[8px]
              font-semibold
              uppercase
              tracking-[0.1em]
              text-[var(--text-soft)]
            "
          >
            Total
          </p>

          <p
            className="
              mt-0.5
              text-xs
              font-bold
              text-[var(--primary)]
              sm:text-sm
            "
          >
            {formatRupiah(subtotal)}
          </p>
        </div>
      </div>

      {/* =================================================
          ITEMS
      ================================================= */}

      {open && (
        <div className="pb-2">
          {category.items.map(
            (item, itemIndex) => {
              const isDisabled =
                editableItemId !== undefined &&
                item.id !== editableItemId;

              return (
                <RevisionItemRow
                  key={item.id}
                  item={item}
                  index={itemIndex}
                  parseNumber={parseNumber}
                  disabled={isDisabled}
                  onChange={(patch) =>
                    onItemChange(
                      item.id,
                      patch,
                    )
                  }
                />
              );
            },
          )}
        </div>
      )}
    </div>
  );
}
