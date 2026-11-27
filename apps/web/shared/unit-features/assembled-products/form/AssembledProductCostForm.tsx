//===============================================================================
// apps\web\shared\unit-features\assembled-products\form\AssembledProductCostForm.tsx
//===============================================================================

"use client";

import {
  Calculator,
  CircleDollarSign,
  HardHat,
  ReceiptText,
  TrendingUp,
} from "lucide-react";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";

/* ===============================================================
   TYPES
=============================================================== */

type CostType =
  | "amount"
  | "percent";

type AssembledProductCostFormProps = {
  materialSubtotal: number;

  overheadValue: number;
  overheadType: CostType;

  laborValue: number;
  laborType: CostType;

  profitValue: number;
  profitType: CostType;

  totalPrice: number;

  onOverheadValueChange: (
    value: number,
  ) => void;

  onOverheadTypeChange: (
    value: CostType,
  ) => void;

  onLaborValueChange: (
    value: number,
  ) => void;

  onLaborTypeChange: (
    value: CostType,
  ) => void;

  onProfitValueChange: (
    value: number,
  ) => void;

  onProfitTypeChange: (
    value: CostType,
  ) => void;
};

/* ===============================================================
   NUMBER FORMAT
=============================================================== */

function formatDecimal(
  value: number,
) {
  return Number(
    value || 0,
  ).toLocaleString(
    "en-US",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  );
}

function formatCurrency(
  value: number,
) {
  return `Rp ${formatDecimal(value)}`;
}

/* ===============================================================
   MAIN
=============================================================== */

export default function AssembledProductCostForm({
  materialSubtotal,

  overheadValue,
  overheadType,

  laborValue,
  laborType,

  profitValue,
  profitType,

  totalPrice,

  onOverheadValueChange,
  onOverheadTypeChange,

  onLaborValueChange,
  onLaborTypeChange,

  onProfitValueChange,
  onProfitTypeChange,
}: AssembledProductCostFormProps) {
  return (
    <GlassCard
      className="
        overflow-hidden
        rounded-3xl
        p-6
        md:p-8
      "
    >
      <div className="space-y-6">
        {/* =====================================================
            HEADER
        ===================================================== */}

        <div>
          <h2 className="text-base font-semibold text-[var(--fg)]">
            Biaya Produksi & Keuntungan
          </h2>

          <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
            Tambahkan overhead, biaya tenaga kerja, dan
            margin keuntungan ke dalam harga produk.
          </p>
        </div>

        {/* =====================================================
            COST ROWS
        ===================================================== */}

        <div
          className="
            -mx-2
            overflow-x-auto
            px-2
            pb-1
            scrollbar-thin
          "
        >
          <div
            className="
              min-w-[760px]
              space-y-3
            "
          >
            <CostRow
              label="Overhead"
              description="Biaya operasional tambahan"
              icon={ReceiptText}
              iconVariant="warning"
              base={materialSubtotal}
              value={overheadValue}
              type={overheadType}
              onValueChange={
                onOverheadValueChange
              }
              onTypeChange={
                onOverheadTypeChange
              }
            />

            <CostRow
              label="Jasa Produksi / Upah Kerja"
              description="Biaya tenaga kerja atau pengerjaan"
              icon={HardHat}
              iconVariant="info"
              base={materialSubtotal}
              value={laborValue}
              type={laborType}
              onValueChange={
                onLaborValueChange
              }
              onTypeChange={
                onLaborTypeChange
              }
            />

            <CostRow
              label="Keuntungan"
              description="Margin keuntungan produk"
              icon={TrendingUp}
              iconVariant="success"
              base={materialSubtotal}
              value={profitValue}
              type={profitType}
              onValueChange={
                onProfitValueChange
              }
              onTypeChange={
                onProfitTypeChange
              }
            />
          </div>
        </div>

        {/* =====================================================
            TOTAL
        ===================================================== */}

        <div
          className="
            flex
            flex-col
            gap-4
            border-t
            border-[var(--border-soft)]
            pt-5
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <div className="flex items-center gap-3">
            <IconWrapper
              icon={Calculator}
              variant="primary"
              size={19}
            />

            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">
                Total Harga Produk
              </p>

              <p className="mt-1 text-xs text-[var(--text-soft)]">
                Material + overhead + tenaga kerja +
                keuntungan
              </p>
            </div>
          </div>

          <div
            className="
              inline-flex
              min-w-[180px]
              items-center
              justify-center
              rounded-2xl
              border
              border-[var(--brand-primary-soft)]
              bg-[var(--brand-primary-soft)]
              px-5
              py-3
              text-lg
              font-bold
              tabular-nums
              text-[var(--brand-primary)]
              shadow-sm
              shadow-[var(--brand-primary)]/5
            "
          >
            {formatCurrency(
              totalPrice,
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

/* ===============================================================
   COST ROW
=============================================================== */

function CostRow({
  label,
  description,
  icon: Icon,
  iconVariant,
  base,
  value,
  type,
  onValueChange,
  onTypeChange,
}: {
  label: string;
  description: string;
  icon: typeof ReceiptText;

  iconVariant:
    | "primary"
    | "secondary"
    | "accent"
    | "success"
    | "warning"
    | "danger"
    | "info";

  base: number;
  value: number;
  type: CostType;

  onValueChange: (
    value: number,
  ) => void;

  onTypeChange: (
    value: CostType,
  ) => void;
}) {
  /* =============================================================
     CALCULATION
  ============================================================= */

  const total =
    type === "percent"
      ? (
          base *
          Number(value || 0)
        ) / 100
      : Number(value || 0);

  return (
    <div
      className="
        w-full
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        px-4
        py-3.5
        transition-all
        duration-200
        hover:border-[var(--brand-primary-soft)]
        sm:px-5
        sm:py-4
      "
    >
      <div
        className="
          flex
          w-full
          min-w-0
          items-center
          gap-4
          sm:gap-5
        "
      >
        {/* =======================================================
            COLUMN 1
        ======================================================= */}

        <div
          className="
            flex
            min-w-0
            flex-1
            items-center
            gap-3
          "
        >
          <IconWrapper
            icon={Icon}
            variant={iconVariant}
            size={19}
            className="
              h-9
              w-9
              shrink-0
              rounded-xl
            "
          />

          <div className="min-w-0 flex-1">
            <p
              className="
                truncate
                text-sm
                font-semibold
                leading-5
                text-[var(--fg)]
              "
            >
              {label}
            </p>

            <p
              className="
                mt-1
                truncate
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              {description}
            </p>
          </div>
        </div>

        {/* =======================================================
            COLUMN 2
            NILAI
        ======================================================= */}

        <div
          className="
            w-[145px]
            shrink-0
          "
        >
          <TextInput
            format="decimal2"
            value={value}
            placeholder="0.00"
            iconLeft={
              <CircleDollarSign
                size={17}
              />
            }
            className="
              w-full
              text-right
              tabular-nums
            "
            inputMode="decimal"
            aria-label={`Nilai ${label}`}
            onChange={(inputValue) => {
              const numericValue =
                Number(
                  String(
                    inputValue ?? "",
                  ).replace(
                    /,/g,
                    "",
                  ),
                );

              onValueChange(
                Number.isFinite(
                  numericValue,
                )
                  ? Math.max(
                      0,
                      numericValue,
                    )
                  : 0,
              );
            }}
          />
        </div>

        {/* =======================================================
            COLUMN 3
            TYPE
        ======================================================= */}

        <div
          className="
            w-[120px]
            shrink-0
          "
        >
          <SearchableSelect
            items={[
              {
                label: "Rupiah",
                value: "amount",
              },
              {
                label: "Persen",
                value: "percent",
              },
            ]}
            value={type}
            placeholder="Tipe"
            onChange={(selectedValue) =>
              onTypeChange(
                selectedValue as CostType,
              )
            }
          />
        </div>

        {/* =======================================================
            COLUMN 4
            TERHITUNG
        ======================================================= */}

        <div
          className="
            flex
            h-10
            w-[180px]
            shrink-0
            items-center
            gap-3
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            px-3.5
            sm:px-4
          "
        >
          <IconWrapper
            icon={Calculator}
            variant="primary"
            size={17}
            className="
              h-8
              w-8
              shrink-0
              rounded-lg
            "
          />

          <span
            className="
              min-w-0
              flex-1
              truncate
              text-right
              text-sm
              font-semibold
              tabular-nums
              text-[var(--fg)]
            "
          >
            {formatCurrency(total)}
          </span>
        </div>
      </div>
    </div>
  );
}