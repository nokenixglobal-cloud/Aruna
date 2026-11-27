//============================================================================
// apps\web\shared\unit-features\products\product-form\ProductFormOverview.tsx
//============================================================================

"use client";

import {
  Check,
  PackagePlus,
} from "lucide-react";

import type { ProductCreateProgress } from "../products-create/types/productCreate.types";

type ProductCreateOverviewProps = {
  progress: ProductCreateProgress;
  completedFields: {
    category: boolean;
    productType: boolean;
    name: boolean;
    baseUnit: boolean;
    warehouse: boolean;
  };
};

export default function ProductCreateOverview({
  progress,
  completedFields,
}: ProductCreateOverviewProps) {
  const items = [
    {
      label: "Kategori",
      completed:
        completedFields.category,
    },
    {
      label: "Jenis Produk",
      completed:
        completedFields.productType,
    },
    {
      label: "Nama Produk",
      completed:
        completedFields.name,
    },
    {
      label: "Satuan",
      completed:
        completedFields.baseUnit,
    },
    {
      label: "Gudang",
      completed:
        completedFields.warehouse,
    },
  ];

  return (
    <div
      className="
        overflow-hidden
        rounded-3xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface)]
        shadow-[0_8px_30px_rgba(15,23,42,0.035)]
        backdrop-blur-xl
      "
    >
      <div className="p-6 md:p-7">
        {/* =================================================
            HEADER
        ================================================= */}

        <div className="flex items-start justify-between gap-5">
          <div className="flex min-w-0 items-start gap-4">
            <div
              className="
                flex
                h-11
                w-11
                shrink-0
                items-center
                justify-center
                rounded-2xl
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <PackagePlus size={21} />
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.16em]
                  text-[var(--brand-primary)]
                "
              >
                Produk Baru
              </p>

              <h1 className="mt-1 text-xl font-bold tracking-tight text-[var(--fg)] md:text-2xl">
                Buat Produk
              </h1>

              <p className="mt-1.5 max-w-2xl text-xs leading-5 text-[var(--text-soft)]">
                Lengkapi informasi produk, harga, inventori,
                supplier, dan media sebelum menyimpan.
              </p>
            </div>
          </div>

          {/* Progress percentage */}

          <div className="shrink-0 text-right">
            <p className="text-[10px] font-medium text-[var(--text-soft)]">
              Kelengkapan
            </p>

            <p className="mt-0.5 text-lg font-bold tabular-nums text-[var(--fg)]">
              {progress.percentage}%
            </p>
          </div>
        </div>

        {/* =================================================
            PROGRESS BAR
        ================================================= */}

        <div className="mt-6">
          <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-soft)]">
            <div
              className="
                h-full
                rounded-full
                bg-[var(--brand-primary)]
                transition-all
                duration-300
              "
              style={{
                width: `${Math.min(
                  100,
                  Math.max(
                    0,
                    progress.percentage
                  )
                )}%`,
              }}
            />
          </div>
        </div>

        {/* =================================================
            CHECKLIST
        ================================================= */}

        <div
          className="
            mt-5
            grid
            gap-2
            sm:grid-cols-2
            lg:grid-cols-5
          "
        >
          {items.map((item) => (
            <ProgressItem
              key={item.label}
              label={item.label}
              completed={
                item.completed
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ===================================================
   PROGRESS ITEM
=================================================== */

function ProgressItem({
  label,
  completed,
}: {
  label: string;
  completed: boolean;
}) {
  return (
    <div
      className={`
        flex
        items-center
        gap-2.5
        rounded-xl
        border
        px-3
        py-2.5
        transition-colors
        ${
          completed
            ? "border-[var(--brand-primary-soft)] bg-[var(--brand-primary-soft)]"
            : "border-[var(--border-soft)] bg-[var(--surface-soft)]"
        }
      `}
    >
      <div
        className={`
          flex
          h-6
          w-6
          shrink-0
          items-center
          justify-center
          rounded-lg
          ${
            completed
              ? "bg-[var(--brand-primary)] text-white"
              : "bg-[var(--surface)] text-[var(--text-soft)]"
          }
        `}
      >
        {completed ? (
          <Check size={13} strokeWidth={3} />
        ) : (
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
        )}
      </div>

      <span
        className={`
          truncate
          text-[11px]
          font-medium
          ${
            completed
              ? "text-[var(--brand-primary)]"
              : "text-[var(--text-soft)]"
          }
        `}
      >
        {label}
      </span>
    </div>
  );
}