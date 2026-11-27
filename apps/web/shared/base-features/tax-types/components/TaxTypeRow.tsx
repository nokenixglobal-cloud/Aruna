//======================================================
// apps/web/app/dashboard/(company)/keuangan/pengaturan/tax-types/components/TaxTypeRow.tsx
//======================================================

"use client";

import {
  ReceiptText,
  Power,
  Pencil,
  Trash2,
} from "lucide-react";

import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import type {TaxType} from "../types/tax-types.types";


/* =====================================================
   PROPS
===================================================== */

interface TaxTypeRowProps {
  taxType: TaxType;
  index: number;
  onEdit: (taxType: TaxType) => void;
  onToggle: (taxType: TaxType) => void;
  onDelete: (taxType: TaxType) => void;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function TaxTypeRow({
  taxType,
  index,
  onEdit,
  onToggle,
  onDelete,
}: TaxTypeRowProps) {

  return (
    <div
      className="
        group
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        transition-all
        duration-200
        hover:border-[var(--primary)]/30
        hover:shadow-sm
      "
    >

      <div
        className="
          flex
          flex-col
          gap-4
          p-4
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >

        <div
          className="
            flex
            min-w-0
            items-center
            gap-3
          "
        >

          {/* =================================================
              NUMBER
          ================================================= */}

          <span
            className="
              w-6
              shrink-0
              font-mono
              text-xs
              font-semibold
              text-[var(--text-soft)]
            "
          >
            {index + 1}.
          </span>


          {/* =================================================
              ACTION
          ================================================= */}

          <RowActionMenu
            actions={[
              {
                label: "Edit",

                icon: (
                  <Pencil size={16} />
                ),

                onClick: () =>
                  onEdit(taxType),
              },

              {
                label:
                  taxType.isActive
                    ? "Nonaktifkan"
                    : "Aktifkan",

                icon: (
                  <Power size={16} />
                ),

                onClick: () =>
                  onToggle(taxType),
              },

              {
                label: "Hapus",

                icon: (
                  <Trash2 size={16} />
                ),

                danger: true,

                onClick: () =>
                  onDelete(taxType),
              },
            ]}
          />


          {/* =================================================
              INFO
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
                flex-wrap
                items-center
                gap-2
              "
            >

              {/* =================================================
                  CATEGORY
              ================================================= */}

              <span
                className="
                  inline-flex
                  items-center
                  rounded-lg
                  border
                  border-[var(--primary)]/20
                  bg-[var(--brand-primary-soft)]
                  px-2.5
                  py-1
                  text-xs
                  font-semibold
                  text-[var(--primary)]
                "
              >
                {taxType.category}
              </span>


              {/* =================================================
                  TYPE
              ================================================= */}

              <span
                className={`
                  truncate
                  text-sm
                  font-semibold
                  tracking-tight
                  ${
                    taxType.isActive
                      ? "text-[var(--fg)]"
                      : "text-[var(--text-soft)] line-through"
                  }
                `}
                title={
                  taxType.type
                }
              >
                {taxType.type}
              </span>


							{/* =================================================
									RATE
							================================================= */}

							<span
								className="
									inline-flex
									items-center
									rounded-lg
									bg-[var(--surface-soft)]
									px-2.5
									py-1
									text-xs
									font-bold
									text-[var(--primary)]
								"
							>
								{Number(
									taxType.rate ?? 0,
								).toLocaleString(
									"id-ID",
									{
										minimumFractionDigits: 0,
										maximumFractionDigits: 4,
									},
								)}
								%
							</span>


              {/* =================================================
                  STATUS
              ================================================= */}

              <StatusPill
                active={
                  taxType.isActive
                }
              />

            </div>


            {/* =================================================
                NAME / CODE
            ================================================= */}

            <div
              className="
                mt-1
                flex
                flex-wrap
                items-center
                gap-2
              "
            >

              <span
                className="
                  text-[11px]
                  font-medium
                  text-[var(--fg)]
                "
              >
                {taxType.name}
              </span>

              <span
                className="
                  rounded-md
                  bg-[var(--surface-soft)]
                  px-1.5
                  py-0.5
                  font-mono
                  text-[9px]
                  text-[var(--text-soft)]
                "
              >
                {taxType.code}
              </span>

            </div>


            {/* =================================================
                DESCRIPTION
            ================================================= */}

            {taxType.description && (
              <p
                className="
                  mt-1
                  truncate
                  text-[10px]
                  text-[var(--text-soft)]
                "
                title={
                  taxType.description
                }
              >
                {taxType.description}
              </p>
            )}

          </div>
        </div>


        {/* =================================================
            ICON
        ================================================= */}

        <div
          className="
            hidden
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            text-[var(--text-soft)]
            transition-colors
            group-hover:text-[var(--primary)]
            sm:flex
          "
        >
          <ReceiptText size={16} />
        </div>

      </div>
    </div>
  );
}