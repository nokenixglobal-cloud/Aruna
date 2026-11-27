//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-detail\components\AssembledProductPricing.tsx
//===============================================================================

"use client";

import {
  Calculator,
  CircleDollarSign,
  Percent,
  TrendingUp,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";

import {
  formatCurrency,
  formatNumber,
  getCostTypeLabel,
} from "../utils/assembledProductDetail.utils";

import type {
  AssembledProductDetail,
} from "../types/assembledProductDetail.types";

/* ============================================================
   PROPS
============================================================ */

type AssembledProductPricingProps = {
  product: AssembledProductDetail;
};

/* ============================================================
   COMPONENT
============================================================ */

export default function AssembledProductPricing({
  product,
}: AssembledProductPricingProps) {
  const costing = product.costing;

  const materialCost = calculateMaterialCost(
    product,
  );

  const overheadCost = calculateCost(
    materialCost,
    costing?.overhead_value ?? 0,
    costing?.overhead_type ?? "amount",
  );

  const laborCost = calculateCost(
    materialCost,
    costing?.labor_value ?? 0,
    costing?.labor_type ?? "amount",
  );

  const profitBase =
    materialCost +
    overheadCost +
    laborCost;

  const profitCost = calculateCost(
    profitBase,
    costing?.profit_value ?? 0,
    costing?.profit_type ?? "amount",
  );

  const totalCost =
    costing?.total_cost ??
    materialCost +
      overheadCost +
      laborCost;

  const estimatedPrice =
    costing?.estimated_price ??
    totalCost + profitCost;

  return (
    <GlassCard
      className="
        rounded-3xl
        p-6
        md:p-8
      "
    >
      <div className="space-y-6">
        {/* ============================================================
            HEADER
        ============================================================ */}

        <div className="flex items-center gap-3">
          <IconWrapper
            icon={Calculator}
            variant="primary"
            size={20}
            className="
              h-10
              w-10
              rounded-xl
            "
          />

          <div>
            <h3
              className="
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              Harga & Biaya
            </h3>

            <p
              className="
                mt-0.5
                text-xs
                text-[var(--text-soft)]
              "
            >
              Rincian estimasi biaya dan harga
              produk.
            </p>
          </div>
        </div>

        {/* ============================================================
            COST BREAKDOWN
        ============================================================ */}

        <div className="space-y-3">
          <PricingRow
            label="Biaya Material"
            value={materialCost}
          />

          <PricingRow
            label="Overhead"
            value={overheadCost}
            detail={getCostDetail(
              costing?.overhead_value,
              costing?.overhead_type,
            )}
          />

          <PricingRow
            label="Tenaga Kerja"
            value={laborCost}
            detail={getCostDetail(
              costing?.labor_value,
              costing?.labor_type,
            )}
          />

          <div
            className="
              border-t
              border-[var(--border-soft)]
              pt-3
            "
          >
            <PricingRow
              label="Total Biaya"
              value={totalCost}
              strong
            />
          </div>
        </div>

        {/* ============================================================
            PROFIT
        ============================================================ */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >
          <div
            className="
              flex
              items-center
              justify-between
              gap-4
            "
          >
            <div className="flex items-center gap-3">
              <IconWrapper
                icon={TrendingUp}
                variant="primary"
                size={17}
                className="
                  h-9
                  w-9
                  shrink-0
                  rounded-xl
                "
              />

              <div>
                <p
                  className="
                    text-[10px]
                    font-medium
                    uppercase
                    tracking-[0.08em]
                    text-[var(--text-soft)]
                  "
                >
                  Profit / Margin
                </p>

                <p
                  className="
                    mt-1
                    text-sm
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  {formatCurrency(profitCost)}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p
                className="
                  text-[10px]
                  font-medium
                  uppercase
                  tracking-[0.08em]
                  text-[var(--text-soft)]
                "
              >
                Margin
              </p>

              <p
                className="
                  mt-1
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                {formatNumber(
                  costing?.margin_percent ?? 0,
                )}
                %
              </p>
            </div>
          </div>
        </div>

        {/* ============================================================
            ESTIMATED PRICE
        ============================================================ */}

        <div
          className="
            relative
            overflow-hidden
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-5
          "
        >
          <div
            className="
              pointer-events-none
              absolute
              -right-10
              -top-10
              h-28
              w-28
              rounded-full
              bg-[var(--brand-primary-soft)]
              opacity-50
              blur-2xl
            "
          />

          <div
            className="
              relative
              flex
              flex-col
              gap-4
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div className="flex items-center gap-3">
              <IconWrapper
                icon={CircleDollarSign}
                variant="primary"
                size={20}
                className="
                  h-11
                  w-11
                  shrink-0
                  rounded-2xl
                "
              />

              <div>
                <p
                  className="
                    text-[10px]
                    font-medium
                    uppercase
                    tracking-[0.08em]
                    text-[var(--text-soft)]
                  "
                >
                  Estimasi Harga Jual
                </p>

                <p
                  className="
                    mt-1
                    text-2xl
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  {formatCurrency(
                    estimatedPrice,
                  )}
                </p>
              </div>
            </div>

            <div
              className="
                flex
                items-center
                gap-2
                text-xs
                text-[var(--text-soft)]
              "
            >
              <Percent size={14} />

              <span>
                Margin{" "}
                {formatNumber(
                  costing?.margin_percent ?? 0,
                )}
                %
              </span>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

/* ============================================================
   MATERIAL COST
============================================================ */

function calculateMaterialCost(
  product: AssembledProductDetail,
): number {
  return (product.components ?? []).reduce(
    (total, component) =>
      total +
      Number(component.total_cost ?? 0),
    0,
  );
}

/* ============================================================
   COST CALCULATION
============================================================ */

function calculateCost(
  base: number,
  value: number,
  type: "amount" | "percent",
): number {
  if (type === "percent") {
    return base * value / 100;
  }

  return value;
}

/* ============================================================
   PRICING ROW
============================================================ */

function PricingRow({
  label,
  value,
  detail,
  strong = false,
}: {
  label: string;
  value: number;
  detail?: string;
  strong?: boolean;
}) {
  return (
    <div
      className="
        flex
        items-center
        justify-between
        gap-4
      "
    >
      <div className="min-w-0">
        <p
          className={`
            text-sm
            text-[var(--fg)]
            ${strong ? "font-bold" : "font-medium"}
          `}
        >
          {label}
        </p>

        {detail && (
          <p
            className="
              mt-0.5
              text-[10px]
              text-[var(--text-soft)]
            "
          >
            {detail}
          </p>
        )}
      </div>

      <p
        className={`
          shrink-0
          text-sm
          text-[var(--fg)]
          ${strong ? "font-bold" : "font-semibold"}
        `}
      >
        {formatCurrency(value)}
      </p>
    </div>
  );
}

/* ============================================================
   COST DETAIL
============================================================ */

function getCostDetail(
  value?: number | null,
  type?: "amount" | "percent" | null,
) {
  if (
    value === null ||
    value === undefined ||
    !value
  ) {
    return undefined;
  }

  if (type === "percent") {
    return `${formatNumber(value)}%`;
  }

  return getCostTypeLabel(type);
}