//====================================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\BudgetCategoryRow.tsx
//====================================================================================

"use client";

import IconAction from "@/components/ui/buttons/IconAction";

/* =====================================================
   TYPES
===================================================== */

export interface BudgetCategoryRowData {
  id: string;
  name: string;
  description?: string | null;
  total_amount?: number | null;
  items_count?: number;
}

interface BudgetCategoryRowProps {
  category: BudgetCategoryRowData;
  open?: boolean;
  onToggle?: () => void;
  onRemove?: () => void;
  children?: React.ReactNode;
}

/* =====================================================
   HELPERS
===================================================== */

const formatRupiah = (
  value: number,
) =>
  `Rp ${(Number(value) || 0).toLocaleString(
    "id-ID",
  )}`;

/* =====================================================
   COMPONENT
===================================================== */

export default function BudgetCategoryRow({
  category,
  open = true,
  onToggle,
  onRemove,
  children,
}: BudgetCategoryRowProps) {
  const description =
    category.description?.trim() || null;

  return (
    <section
      className="
        overflow-hidden
        rounded-xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        transition-all
        duration-200
        hover:border-[var(--primary)]/20
      "
    >
      {/* =================================================
          CATEGORY HEADER
      ================================================= */}

      <div
        className="
          relative
          flex
          min-w-0
          items-center
          gap-3
          px-3
          py-3
          sm:px-4
          sm:py-3.5
        "
      >
        {/* =================================================
            CHEVRON
        ================================================= */}

        <IconAction
          variant={
            open
              ? "chevron-down"
              : "chevron-right"
          }
          style="ghost"
          size="sm"
          onClick={onToggle}
          title={
            open
              ? "Tutup kategori"
              : "Buka kategori"
          }
          className="
            shrink-0
            rounded-xl
            bg-[var(--brand-primary-soft)]
            text-[var(--primary)]

            hover:bg-[var(--primary)]/10
            hover:text-[var(--primary)]
          "
        />

        {/* =================================================
            CATEGORY INFO
        ================================================= */}

        <div
          className="
            min-w-0
            flex-1
          "
        >
          {/* =================================================
              BARIS 1
              Kategori Pengeluaran | Keterangan
          ================================================= */}

          <div
            className="
              flex
              min-w-0
              items-center
              gap-x-2
            "
          >
            {/* CATEGORY NAME */}

            <span
              className="
                min-w-0
                shrink-0
                truncate
                text-sm
                font-bold
                text-[var(--fg)]
              "
              title={category.name}
            >
              {category.name ||
                "Kategori"}
            </span>

            {/* DESCRIPTION */}

            {description && (
              <>
                <span
                  className="
                    shrink-0
                    text-xs
                    font-medium
                    text-[var(--text-soft)]
                  "
                >
                  |
                </span>

                <span
                  className="
                    min-w-0
                    truncate
                    text-[10px]
                    font-medium
                    text-[var(--text-soft)]
                  "
                  title={description}
                >
                  {description}
                </span>
              </>
            )}
          </div>

          {/* =================================================
              BARIS 2
              Jumlah Jenis Pengeluaran
          ================================================= */}

          <p
            className="
              mt-1
              text-[10px]
              font-medium
              text-[var(--text-soft)]
            "
          >
            {category.items_count ?? 0}{" "}
            Jenis Pengeluaran
          </p>
        </div>

        {/* =================================================
            TOTAL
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
            "
          >
            {formatRupiah(
              Number(
                category.total_amount ??
                  0,
              ),
            )}
          </p>
        </div>

        {/* =================================================
            REMOVE
        ================================================= */}

        {onRemove && (
          <IconAction variant="delete" title="Hapus kategori" size="sm" onClick={onRemove} />
        )}
      </div>

      {/* =================================================
          CATEGORY CONTENT
      ================================================= */}

      {open && children && (
        <div
          className="
            border-t
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]/30
            px-3
            pb-3
            pt-3
            sm:px-4
            sm:pb-4
          "
        >
          <div
            className="
              ml-6
              min-w-0
              sm:ml-8
            "
          >
            {children}
          </div>
        </div>
      )}
    </section>
  );
}
