//==================================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\BudgetTypesCard.tsx
//==================================================================================

"use client";

import BudgetTypeRow, {
  BudgetTypeRowData,
} from "./BudgetTypeRow";

/* =====================================================
   TYPES
===================================================== */

interface BudgetTypesCardProps {
  types: BudgetTypeRowData[];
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
   COMPONENT
===================================================== */

export default function BudgetTypesCard({
  types,
  onUpdate,
  readOnly = false,
}: BudgetTypesCardProps) {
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
          TYPES HEADER
      ================================================= */}

      <div
        className="
          hidden
          border-b
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-4
          py-3
          md:grid
          md:grid-cols-[42px_minmax(max-content,1fr)_minmax(0,1fr)_minmax(150px,220px)]
          md:items-center
          md:gap-3
          text-[10px]
          font-bold
          uppercase
          tracking-[0.08em]
          text-[var(--text-soft)]
        "
      >
        <div className="pl-1">
          No
        </div>

        <div>
          Jenis Pengeluaran
        </div>

        <div>
          Item Pengeluaran
        </div>

        <div className="text-right">
          Nominal
        </div>
      </div>

      {/* =================================================
          TYPES
      ================================================= */}

      <div>
        {types.length > 0 ? (
          types.map(
            (type, index) => (
              <BudgetTypeRow
                key={type.id}
                type={type}
                index={index}
                onUpdate={
                  onUpdate
                    ? (
                        typeId,
                        patch,
                      ) =>
                        onUpdate(
                          typeId,
                          patch,
                        )
                    : undefined
                }
                readOnly={
                  readOnly
                }
              />
            ),
          )
        ) : (
          <div
            className="
              px-4
              py-8
              text-center
              text-xs
              text-[var(--text-soft)]
            "
          >
            Belum ada jenis
            pengeluaran.
          </div>
        )}
      </div>
    </div>
  );
}