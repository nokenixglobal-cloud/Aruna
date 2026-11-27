//================================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\BudgetTypeRow.tsx
//================================================================================


"use client";

import TextInput from "@/components/ui/forms/TextInput";

/* =====================================================
   TYPES
===================================================== */

export type BudgetTypeRowData = {
  id: string;
  expense_type_id?: string | null;
  name: string;
  description?: string | null;
  item?: string | null;
  nominal: number;
};

interface BudgetTypeRowProps {
  type: BudgetTypeRowData;
  index: number;
  onUpdate?: (
    typeId: string,
    patch: {
      nominal?: number;
      item?: string;
    },
  ) => void;
  readOnly?: boolean;
}

/* =====================================================
   HELPERS
===================================================== */

const formatNumber = (value: number) =>
  Number(value || 0).toLocaleString("id-ID");

const parseNumber = (value: string) =>
  Number(value.replace(/\D/g, "")) || 0;

/* =====================================================
   COMPONENT
===================================================== */

export default function BudgetTypeRow({
  type,
  index,
  onUpdate,
  readOnly = false,
}: BudgetTypeRowProps) {
  const description =
    type.description?.trim() || "-";

  return (
    <div
      className="
        border-b
        border-[var(--border-soft)]
        px-3
        py-3
        last:border-b-0
        md:px-4
      "
    >
      <div
        className="
          grid
          grid-cols-1
          gap-3
          md:grid-cols-[42px_max-content_minmax(0,1fr)_minmax(150px,220px)]
          md:items-center
          md:gap-3
        "
      >
        {/* =================================================
            NO
        ================================================= */}

        <div
          className="
            flex
            items-center
            text-xs
            font-semibold
            text-[var(--text-soft)]
          "
        >
          <span className="md:hidden">
            No.{" "}
          </span>

          {index + 1}.
        </div>

        {/* =================================================
            JENIS + KETERANGAN
        ================================================= */}

        <div
          className="
            min-w-0
            md:self-center
          "
        >
          <p
            className="
              whitespace-nowrap
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            {type.name || "-"}
          </p>

          <p
            className="
              mt-0.5
              whitespace-nowrap
              text-[10px]
              leading-4
              text-[var(--text-soft)]
            "
            title={description}
          >
            {description}
          </p>
        </div>

        {/* =================================================
            ITEM PENGELUARAN
        ================================================= */}

        <div className="min-w-0">
          <p
            className="
              mb-1
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.08em]
              text-[var(--text-soft)]
              md:hidden
            "
          >
            Item Pengeluaran
          </p>

          <TextInput
            value={type.item ?? ""}
            onChange={(value) =>
              onUpdate?.(type.id, {
                item: String(value),
              })
            }
            placeholder="Masukkan item pengeluaran"
            disabled={
              readOnly || !onUpdate
            }
          />
        </div>

        {/* =================================================
            NOMINAL
        ================================================= */}

        <div className="min-w-0">
          <p
            className="
              mb-1
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.08em]
              text-[var(--text-soft)]
              md:hidden
            "
          >
            Nominal
          </p>

          <TextInput
            value={
              type.nominal
                ? formatNumber(
                    type.nominal,
                  )
                : ""
            }
            onChange={(value) =>
              onUpdate?.(type.id, {
                nominal:
                  parseNumber(
                    String(value),
                  ),
              })
            }
            placeholder="0"
            disabled={
              readOnly || !onUpdate
            }
          />
        </div>
      </div>
    </div>
  );
}