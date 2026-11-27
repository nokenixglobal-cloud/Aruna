//===================================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\BudgetEntityCard.tsx
//===================================================================================

"use client";

import {
  ChevronDown,
  ChevronRight,
  CalendarDays,
} from "lucide-react";

/* =====================================================
   TYPES
===================================================== */

export interface BudgetEntityCardData {
  id: string;
  name: string;

  total_amount?: number | null;

  categories?: number;

  type_count?: number;

  period_label?: string | null;

  status?: "draft" | "active" | "closed";

  children?: React.ReactNode;
}

interface BudgetEntityCardProps {
  entity: BudgetEntityCardData;

  open?: boolean;

  onToggle?: () => void;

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
   STATUS
===================================================== */

const STATUS_LABEL = {
  draft: "Draft",
  active: "Aktif",
  closed: "Ditutup",
} as const;

/* =====================================================
   COMPONENT
===================================================== */

export default function BudgetEntityCard({
  entity,
  open = true,
  onToggle,
  children,
}: BudgetEntityCardProps) {
  return (
    <section
      className="
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        shadow-sm
        transition-all
        duration-200
        hover:border-[var(--primary)]/20
      "
    >
      {/* =================================================
          ENTITY HEADER
          
          SATU ROW:
          
          > [ICON] Nama
          2 Kategori | 5 Jenis Pengeluaran
          Status
          -----------------------------
          Total Rp xxx
      ================================================= */}

      <button
        type="button"
        onClick={onToggle}
        aria-label={
          open
            ? "Tutup anggaran"
            : "Buka anggaran"
        }
        className="
          flex
          w-full
          items-center
          gap-4
          px-4
          py-4
          text-left
          transition-colors
          duration-200
          hover:bg-[var(--surface-soft)]/50
          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-inset
          focus-visible:ring-[var(--primary)]
          sm:px-5
        "
      >
        {/* =================================================
            LEFT CONTENT
        ================================================= */}

        <div
          className="
            flex
            min-w-0
            flex-1
            items-center
            gap-3
          "
        >
          {/* CHEVRON */}

          <span
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            {open ? (
              <ChevronDown size={17} />
            ) : (
              <ChevronRight size={17} />
            )}
          </span>

          {/* ICON */}

          <span
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--surface-soft)]
              text-[var(--primary)]
            "
          >
            <CalendarDays size={17} />
          </span>

          {/* =================================================
              NAME
          ================================================= */}

          <p
            className="
              min-w-0
              shrink-0
              truncate
              text-sm
              font-bold
              text-[var(--fg)]
            "
            title={entity.name}
          >
            {entity.name ||
              "Periode Anggaran"}
          </p>

					{/* =================================================
							META — SATU BARIS
					================================================= */}

					<div
						className="
							flex
							min-w-0
							flex-1
							items-center
							gap-2
							overflow-hidden
							text-[10px]
							text-[var(--text-soft)]
						"
					>
						{/* CATEGORY */}

						{typeof entity.categories ===
							"number" && (
							<>
								<span className="shrink-0">
									{entity.categories} Kategori
								</span>

								<span
									className="
										shrink-0
										text-[var(--border-soft)]
									"
								>
									|
								</span>
							</>
						)}

						{/* TYPE */}

						{typeof entity.type_count ===
							"number" && (
							<span className="truncate">
								{entity.type_count} Jenis Pengeluaran
							</span>
						)}

						{/* STATUS */}

						{entity.status && (
							<span
								className={`
									inline-flex
									shrink-0
									items-center
									rounded-full
									border
									px-2
									py-0.5
									text-[9px]
									font-semibold
									${
										entity.status === "active"
											? "bg-[var(--success)]/10 text-[var(--success)]"
											: entity.status === "draft"
												? "bg-[var(--warning)]/10 text-[var(--warning)]"
												: "bg-[var(--surface-soft)] text-[var(--text-soft)]"
									}
								`}
							>
								{STATUS_LABEL[entity.status]}
							</span>
						)}
					</div>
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
              text-[9px]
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
            {formatRupiah(
              Number(
                entity.total_amount ??
                  0,
              ),
            )}
          </p>
        </div>
      </button>

      {/* =================================================
          ENTITY CONTENT
      ================================================= */}

      {open && children && (
        <div
          className="
            border-t
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]/20
            px-3
            pb-4
            pt-3
            sm:px-4
            sm:pl-8
          "
        >
          {children}
        </div>
      )}
    </section>
  );
}