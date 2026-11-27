//===================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\RevisionItemRow.tsx
//===================================================================

"use client";

import TextInput from "@/components/ui/forms/TextInput";

/* =====================================================
   TYPES
===================================================== */

export interface RevisionItemRowData {
  id: string;
  expense_type_id: string;
  name: string;
	description: string;
  nominal: number;
  note: string;
}

interface RevisionItemRowProps {
  item: RevisionItemRowData;
  index: number;

  disabled?: boolean;

  onChange: (
    patch: Partial<{
      nominal: number;
      note: string;
    }>,
  ) => void;

  parseNumber: (
    value: string,
  ) => number;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function RevisionItemRow({
  item,
  index,
  disabled = false,
  onChange,
  parseNumber,
}: RevisionItemRowProps) {
  return (
    <div
      className={`
        ml-8
        px-4
        py-1.5
        border-b
        border-[var(--border-soft)]
        last:border-b-0
        transition-colors
        duration-200
        ${
          disabled
            ? "opacity-45 grayscale"
            : "hover:bg-[var(--surface-soft)]/20"
        }
      `}
    >
      <div
        className="
          grid
          gap-2
          sm:grid-cols-[32px_max-content_1px_minmax(0,1fr)_360px_180px]
          sm:items-center
          sm:gap-3
        "
      >
        {/* =================================================
            NUMBER
        ================================================= */}

        <div
          className="
            pl-11
            text-[10px]
            font-medium
            text-[var(--text-soft)]
          "
        >
          {index + 1}.
        </div>

          {/* TYPE */}
          <div className="min-w-0 pl-8">
            <p className="truncate text-xs font-semibold text-[var(--fg)] sm:text-sm">
              {item.name}
            </p>
          </div>

          {/* PEMISAH SETELAH TYPE */}
          <div className="h-5 w-px bg-[var(--border-soft)]" />

          {/* KETERANGAN DARI DB */}
          <div className="min-w-0">
            <p
              className="truncate text-xs text-[var(--text-soft)] sm:text-sm"
              title={item.description}
            >
              {item.description || "-"}
            </p>
          </div>

          {/* NOTE — TANPA PEMISAH */}
          <div className="min-w-0">
            <TextInput
              value={item.note ?? ""}
              disabled={disabled}
              onChange={(value) =>
                onChange({
                  note: String(value),
                })
              }
              placeholder="Keterangan"
            />
          </div>

          {/* NOMINAL */}
          <div className="min-w-0">
            <TextInput
              className="text-right"
              disabled={disabled}
              value={
                item.nominal > 0
                  ? item.nominal.toLocaleString("id-ID")
                  : ""
              }
              onChange={(value) =>
                onChange({
                  nominal: parseNumber(String(value)),
                })
              }
              placeholder="0"
            />
          </div>
      </div>
    </div>
  );
}
