//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-detail\components\AssembledProductOverview.tsx
//===============================================================================

"use client";

import {
  Boxes,
  CheckCircle2,
  Layers,
  Package,
  Ruler,
  Wrench,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StatusPill from "@/components/ui/common/StatusPill";

import {
  formatCurrency,
  getAssembledProductStatus,
  getAssembledProductStatusLabel,
  getProductionTypeLabel,
} from "../utils/assembledProductDetail.utils";

import type {
  AssembledProductDetail,
} from "../types/assembledProductDetail.types";

/* ============================================================
   PROPS
============================================================ */

type AssembledProductOverviewProps = {
  product: AssembledProductDetail;
};

/* ============================================================
   COMPONENT
============================================================ */

export default function AssembledProductOverview({
  product,
}: AssembledProductOverviewProps) {
  const status =
    getAssembledProductStatus(
      product,
    );

  const statusLabel =
    getAssembledProductStatusLabel(
      product,
    );

  const estimatedPrice =
    product.costing
      ?.estimated_price ??
    product.cost_estimate;

  return (
    <GlassCard
      className="
        relative
        overflow-hidden
        rounded-3xl
        p-6
        md:p-8
      "
    >
      {/* ============================================================
          DECORATION
      ============================================================ */}

      <div
        className="
          pointer-events-none
          absolute
          -right-20
          -top-24
          h-56
          w-56
          rounded-full
          bg-[var(--brand-primary-soft)]
          opacity-50
          blur-3xl
        "
      />

      <div className="relative space-y-6">
        {/* ============================================================
            HEADER
        ============================================================ */}

        <div
          className="
            flex
            flex-col
            gap-4
            sm:flex-row
            sm:items-start
            sm:justify-between
          "
        >
          <div className="flex min-w-0 items-start gap-4">
            <IconWrapper
              icon={Layers}
              variant="primary"
              size={22}
              className="
                h-12
                w-12
                shrink-0
                rounded-2xl
              "
            />

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  className="
                    text-xl
                    font-bold
                    leading-7
                    text-[var(--fg)]
                  "
                >
                  {product.name ||
                    "Produk Rakitan"}
                </h2>

                <StatusPill
                  status={status}
                  size="xs"
                  variant="soft"
                  label={statusLabel}
                />
              </div>

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Template jasa & struktur
                produk custom
              </p>
            </div>
          </div>
        </div>

        {/* ============================================================
            SHORT DESCRIPTION
        ============================================================ */}

        {product.short_description && (
          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-4
              py-3.5
            "
          >
            <p
              className="
                text-sm
                leading-6
                text-[var(--fg)]
              "
            >
              {product.short_description}
            </p>
          </div>
        )}

        {/* ============================================================
            QUICK INFORMATION
        ============================================================ */}

        <div
          className="
            grid
            gap-3
            sm:grid-cols-2
            xl:grid-cols-4
          "
        >
          <OverviewItem
            icon={Package}
            label="Kategori"
            value={
              product.product_category_name ||
              "Belum tersedia"
            }
          />

          <OverviewItem
            icon={Layers}
            label="Jenis"
            value={
              product.product_type_name ||
              "Belum tersedia"
            }
          />

          <OverviewItem
            icon={Wrench}
            label="Tipe Produksi"
            value={getProductionTypeLabel(
              product.production_type,
            )}
          />

          <OverviewItem
            icon={Ruler}
            label="Satuan Output"
            value={
              product.product_unit_name
                ? `${product.product_unit_name}${
                    product.product_unit_symbol
                      ? ` (${product.product_unit_symbol})`
                      : ""
                  }`
                : "Belum tersedia"
            }
          />
        </div>

        {/* ============================================================
            PRODUCT SUMMARY
        ============================================================ */}

        <div
          className="
            grid
            gap-3
            border-t
            border-[var(--border-soft)]
            pt-5
            sm:grid-cols-3
          "
        >
          <SummaryItem
            icon={Boxes}
            label="Komponen"
            value={`${product.component_count} item`}
          />

          <SummaryItem
            icon={CheckCircle2}
            label="Status"
            value={statusLabel}
          />

          <SummaryItem
            icon={Layers}
            label="Estimasi Harga"
            value={formatCurrency(
              estimatedPrice,
            )}
          />

          <SummaryItem
            icon={Package}
            label="Berat Total Rakitan"
            value={product.component_count === 0 ? "—" : product.weight_complete === false ? "Lengkapi berat bahan" : `${Number(product.total_weight_kg ?? 0).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kg`}
          />
        </div>
      </div>
    </GlassCard>
  );
}

/* ============================================================
   OVERVIEW ITEM
============================================================ */

function OverviewItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Package;
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        flex
        min-w-0
        items-center
        gap-3
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-4
      "
    >
      <IconWrapper
        icon={Icon}
        variant="primary"
        size={17}
        className="
          h-9
          w-9
          shrink-0
          rounded-xl
        "
      />

      <div className="min-w-0">
        <p
          className="
            text-[10px]
            font-medium
            uppercase
            tracking-[0.08em]
            text-[var(--text-soft)]
          "
        >
          {label}
        </p>

        <p
          className="
            mt-1
            truncate
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          {value}
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   SUMMARY ITEM
============================================================ */

function SummaryItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Layers;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <IconWrapper
        icon={Icon}
        variant="primary"
        size={17}
        className="
          h-9
          w-9
          shrink-0
          rounded-xl
        "
      />

      <div className="min-w-0">
        <p
          className="
            text-[10px]
            font-medium
            uppercase
            tracking-[0.08em]
            text-[var(--text-soft)]
          "
        >
          {label}
        </p>

        <p
          className="
            mt-1
            truncate
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          {value}
        </p>
      </div>
    </div>
  );
}
