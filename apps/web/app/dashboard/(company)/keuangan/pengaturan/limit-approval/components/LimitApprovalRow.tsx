//====================================================================================================
// apps\web\app\dashboard\(company)\keuangan\pengaturan\limit-approval\components\LimitApprovalRow.tsx
//====================================================================================================

"use client";

import {
  FileKey2,
  Power,
  Trash2,
} from "lucide-react";

import RowActionMenu
  from "@/components/ui/common/RowActionMenu";

import StatusPill
  from "@/components/ui/common/StatusPill";

import type {
  LimitApproval,
} from "../types/limit-approval.types";

/* =====================================================
   PROPS
===================================================== */

interface LimitApprovalRowProps {
  limit: LimitApproval;

  index: number;

  onToggle: (
    limit: LimitApproval,
  ) => void;

  onDelete: (
    limit: LimitApproval,
  ) => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function LimitApprovalRow({
  limit,
  index,
  onToggle,
  onDelete,
}: LimitApprovalRowProps) {
  const roleName =
    limit.role_name ||
    "Jabatan tidak diketahui";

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
              hidden
              w-7
              shrink-0
              font-mono
              text-[10px]
              font-semibold
              text-[var(--text-soft)]
              sm:block
            "
          >
            {String(index + 1).padStart(2, "0")}
          </span>

          {/* =================================================
              ACTION
          ================================================= */}

          <RowActionMenu
            actions={[
              {
                label:
                  limit.isActive
                    ? "Nonaktifkan"
                    : "Aktifkan",

                icon: <Power size={16} />,

                onClick: () =>
                  onToggle(limit),
              },

              {
                label: "Hapus",

                icon: <Trash2 size={16} />,

                danger: true,

                onClick: () =>
                  onDelete(limit),
              },
            ]}
          />

          {/* =================================================
              INFO
          ================================================= */}

          <div className="min-w-0 flex-1">

            {/* =================================================
                MAIN ROW
            ================================================= */}

            <div
              className="
                flex
                flex-wrap
                items-center
                gap-2
              "
            >
              {/* ROLE */}

              <span
                className="
                  inline-flex
                  min-w-0
                  max-w-[280px]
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
                title={roleName}
              >
                <span className="truncate">
                  {roleName}
                </span>
              </span>

              {/* NOMINAL */}

              <span
                className={`
                  truncate
                  text-sm
                  font-semibold
                  tracking-tight
                  ${
                    limit.isActive
                      ? "text-[var(--fg)]"
                      : "text-[var(--text-soft)] line-through"
                  }
                `}
                title={
                  `Rp ${limit.nominal.toLocaleString(
                    "id-ID",
                  )}`
                }
              >
                Rp{" "}
                {limit.nominal.toLocaleString(
                  "id-ID",
                )}
              </span>

              <span className="rounded-lg border border-[var(--border-soft)] bg-[var(--surface-soft)] px-2.5 py-1 text-[10px] font-medium text-[var(--text-soft)]">
                Pengeluaran
              </span>

              {/* STATUS */}

              <StatusPill
                active={limit.isActive}
              />
            </div>

            {/* =================================================
                DESCRIPTION
            ================================================= */}

            {limit.keterangan && (
              <p
                className="
                  mt-1
                  truncate
                  text-[10px]
                  text-[var(--text-soft)]
                "
                title={limit.keterangan}
              >
                {limit.keterangan}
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
          <FileKey2 size={16} />
        </div>
      </div>
    </div>
  );
}
