//======================================================
// apps/web/shared/unit-features/products/product-variants/components/VariantAnalysis.tsx
//======================================================

"use client";

import {
  AlertTriangle,
  Barcode,
  CheckCircle2,
  Database,
  Layers3,
  Package,
  Ruler,
  Sparkles,
  Wallet,
} from "lucide-react";

import StatusPill from "@/components/ui/common/StatusPill";

import type {
  Product,
  ProductVariantStats,
} from "../types/productVariants.types";

import {
  formatNumber,
  formatRupiah,
  getProductBrand,
  getProductPriceMode,
  getProductSku,
  getProductSupplier,
} from "../utils/productVariants.utils";

/* ======================================================
   TYPES
====================================================== */

interface VariantAnalysisProps {
  product: Product | null;
  stats: ProductVariantStats;
}

/* ======================================================
   COMPONENT
====================================================== */

export default function VariantAnalysis({
  product,
  stats,
}: VariantAnalysisProps) {
  const {
    totalVariant,
    totalStock,
    minPrice,
    maxPrice,
    completeCount,
    incompleteCount,
    completion,
    multiUnitCount,
  } = stats;

  const isComplete =
    incompleteCount === 0;

  const priceMode =
    getProductPriceMode(product);

  const sku =
    getProductSku(product);

  const brand =
    getProductBrand(product);

  const supplier =
    getProductSupplier(product);

  return (
    <div className="space-y-3">

      {/* ==================================================
          PRODUCT STATUS
      ================================================== */}

      <AnalysisCard>
        <div className="
          flex items-center
          justify-between gap-3
        ">
          <div className="min-w-0">
            <Label>
              Status Product
            </Label>

            <p className="
              mt-1
              text-base
              font-black
              text-[var(--fg)]
            ">
              {product?.is_active
                ? "Aktif"
                : "Nonaktif"}
            </p>

            {priceMode && (
              <div className="mt-2">
                <StatusPill
                  label={priceMode}
                  color="blue"
                />
              </div>
            )}
          </div>

          <StatusIcon
            active={
              Boolean(
                product?.is_active
              )
            }
            icon={CheckCircle2}
          />
        </div>
      </AnalysisCard>

      {/* ==================================================
          COMPLETION
      ================================================== */}

      <AnalysisCard>
        <div className="
          flex items-center
          justify-between gap-3
        ">
          <div>
            <Label>
              Completion
            </Label>

            <p className="
              mt-1
              text-3xl
              font-black
              tracking-tight
              text-[var(--fg)]
            ">
              {completion}%
            </p>

            <p className="
              mt-1
              text-[10px]
              text-[var(--text-soft)]
            ">
              {completeCount} dari{" "}
              {totalVariant} variant
              lengkap
            </p>
          </div>

          <CompletionRing
            completion={completion}
            completeCount={
              completeCount
            }
            totalVariant={
              totalVariant
            }
          />
        </div>

        <ProgressBar
          value={completion}
        />
      </AnalysisCard>

      {/* ==================================================
          METRICS
          Tetap 2 kolom
      ================================================== */}

      <div className="
        grid
        grid-cols-2
        gap-3
      ">
        <MetricCard
          icon={Package}
          label="Total Stock"
          value={formatNumber(
            totalStock
          )}
          tone="blue"
        />

        <MetricCard
          icon={Ruler}
          label="Multi Satuan"
          value={String(
            multiUnitCount
          )}
          tone="amber"
        />
      </div>

      {/* ==================================================
          PRICE
      ================================================== */}

      <AnalysisCard>
        <div className="
          flex items-center gap-3
        ">
          <StatusIcon
            active={
              minPrice > 0 ||
              maxPrice > 0
            }
            icon={Wallet}
            tone="emerald"
          />

          <div className="min-w-0">
            <Label>
              Range Harga
            </Label>

            <p className="
              mt-1
              truncate
              text-sm
              font-black
              text-[var(--fg)]
            ">
              {minPrice > 0 ||
              maxPrice > 0
                ? `${formatRupiah(
                    minPrice
                  )} - ${formatRupiah(
                    maxPrice
                  )}`
                : "Belum diatur"}
            </p>
          </div>
        </div>
      </AnalysisCard>

      {/* ==================================================
          PRODUCT INFO TAMBAHAN
          Hanya bagian tambahan yang dibuat vertikal
      ================================================== */}

      <div className="space-y-3">
        <InfoCard
          icon={Barcode}
          label="SKU"
          value={sku}
          accent="blue"
        />

        <InfoCard
          icon={Sparkles}
          label="Brand"
          value={brand}
          accent="violet"
        />

        <InfoCard
          icon={Database}
          label="Supplier"
          value={supplier}
          accent="emerald"
        />
      </div>

      {/* ==================================================
          READINESS MESSAGE
      ================================================== */}

      <div
        className={[
          "relative overflow-hidden",
          "rounded-2xl border p-3.5",
          isComplete
            ? "border-emerald-200 bg-gradient-to-br from-emerald-50/90 to-green-50/40"
            : "border-amber-200 bg-gradient-to-br from-amber-50/90 to-orange-50/40",
        ].join(" ")}
      >
        <div className="
          flex items-start gap-3
        ">
          <div
            className={[
              "flex h-9 w-9 shrink-0",
              "items-center justify-center",
              "rounded-xl",
              isComplete
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-700",
            ].join(" ")}
          >
            {isComplete ? (
              <CheckCircle2
                size={16}
              />
            ) : (
              <AlertTriangle
                size={16}
              />
            )}
          </div>

          <div className="min-w-0">
            <p
              className={[
                "text-xs font-black",
                isComplete
                  ? "text-emerald-950"
                  : "text-amber-950",
              ].join(" ")}
            >
              {isComplete
                ? "Semua variant siap disimpan"
                : `${incompleteCount} variant perlu dilengkapi`}
            </p>

            <p
              className={[
                "mt-1 text-[10px]",
                "leading-relaxed",
                isComplete
                  ? "text-emerald-700"
                  : "text-amber-700",
              ].join(" ")}
            >
              {isComplete
                ? "Konfigurasi dasar setiap variant sudah lengkap."
                : "Pastikan setiap variant memiliki nama dan harga sebelum menyimpan."}
            </p>
          </div>
        </div>
      </div>

      {/* ==================================================
          QUICK READINESS
      ================================================== */}

      <div className="
        rounded-2xl
        border border-[var(--border-soft)]
        bg-[var(--surface)]
        p-3.5
        shadow-sm
      ">
        <div className="
          mb-2.5
          flex items-center gap-2
        ">
          <Layers3
            size={14}
            className="
              text-[var(--brand-primary)]
            "
          />

          <p className="
            text-[10px]
            font-black
            uppercase
            tracking-[0.14em]
            text-[var(--text-soft)]
          ">
            Variant Readiness
          </p>
        </div>

        <div className="space-y-1.5">
          <ReadinessRow
            icon={Layers3}
            label="Variant"
            value={totalVariant}
          />

          <ReadinessRow
            icon={Ruler}
            label="Multi Satuan"
            value={
              multiUnitCount
            }
          />

          <ReadinessRow
            icon={CheckCircle2}
            label="Lengkap"
            value={
              completeCount
            }
          />
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   ANALYSIS CARD
====================================================== */

function AnalysisCard({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="
      rounded-2xl
      border border-[var(--border-soft)]
      bg-[var(--surface-soft)]/45
      p-3.5
      shadow-sm
      transition-all duration-200
      hover:border-[var(--brand-primary)]/15
      hover:bg-[var(--surface)]
      hover:shadow-md
    ">
      {children}
    </div>
  );
}

/* ======================================================
   INFO CARD
   Untuk SKU / Brand / Supplier
====================================================== */

function InfoCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  accent: "blue" | "violet" | "emerald";
}) {
  const accentStyles = {
    blue: {
      icon:
        "border-blue-200 bg-blue-50 text-blue-600",
    },

    violet: {
      icon:
        "border-violet-200 bg-violet-50 text-violet-600",
    },

    emerald: {
      icon:
        "border-emerald-200 bg-emerald-50 text-emerald-600",
    },
  };

  return (
    <div className="
      group
      rounded-2xl
      border border-[var(--border-soft)]
      bg-[var(--surface)]
      p-3
      shadow-sm
      transition-all duration-200
      hover:-translate-y-0.5
      hover:border-[var(--brand-primary)]/20
      hover:shadow-md
    ">
      <div className="
        flex items-center gap-3
      ">
        <div
          className={[
            "flex h-9 w-9 shrink-0",
            "items-center justify-center",
            "rounded-xl border",
            "transition-transform duration-200",
            "group-hover:scale-105",
            accentStyles[accent].icon,
          ].join(" ")}
        >
          <Icon size={15} />
        </div>

        <div className="min-w-0">
          <p className="
            text-[9px]
            font-bold
            uppercase
            tracking-[0.14em]
            text-[var(--text-soft)]
          ">
            {label}
          </p>

          <p className="
            mt-1
            truncate
            text-sm
            font-black
            text-[var(--fg)]
          ">
            {value || "-"}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   LABEL
====================================================== */

function Label({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <p className="
      text-[10px]
      font-bold
      uppercase
      tracking-[0.13em]
      text-[var(--text-soft)]
    ">
      {children}
    </p>
  );
}

/* ======================================================
   STATUS ICON
====================================================== */

function StatusIcon({
  active,
  icon: Icon,
  tone = "primary",
}: {
  active: boolean;
  icon: React.ElementType;
  tone?: "primary" | "emerald";
}) {
  const styles =
    tone === "emerald"
      ? active
        ? "border-emerald-200 bg-emerald-50 text-emerald-600"
        : "border-[var(--border-soft)] bg-[var(--surface)] text-[var(--text-soft)]"
      : active
        ? "border-[var(--brand-primary)]/15 bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"
        : "border-[var(--border-soft)] bg-[var(--surface)] text-[var(--text-soft)]";

  return (
    <div
      className={[
        "flex h-10 w-10 shrink-0",
        "items-center justify-center",
        "rounded-xl border",
        styles,
      ].join(" ")}
    >
      <Icon size={17} />
    </div>
  );
}

/* ======================================================
   COMPLETION RING
====================================================== */

function CompletionRing({
  completion,
  completeCount,
  totalVariant,
}: {
  completion: number;
  completeCount: number;
  totalVariant: number;
}) {
  const radius = 20;

  const circumference =
    2 * Math.PI * radius;

  const safeCompletion =
    Math.min(
      100,
      Math.max(0, completion)
    );

  const offset =
    circumference -
    (safeCompletion / 100) *
      circumference;

  return (
    <div className="
      relative
      flex h-14 w-14
      shrink-0
      items-center
      justify-center
    ">
      <svg
        viewBox="0 0 52 52"
        className="
          h-14 w-14
          -rotate-90
        "
      >
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          className="
            text-[var(--border-soft)]
          "
        />

        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={
            circumference
          }
          strokeDashoffset={
            offset
          }
          className="
            text-[var(--brand-primary)]
            transition-all
            duration-500
          "
        />
      </svg>

      <span className="
        absolute
        text-[9px]
        font-black
        text-[var(--brand-primary)]
      ">
        {completeCount}/
        {totalVariant}
      </span>
    </div>
  );
}

/* ======================================================
   PROGRESS BAR
====================================================== */

function ProgressBar({
  value,
}: {
  value: number;
}) {
  const safeValue =
    Math.min(
      100,
      Math.max(0, value)
    );

  return (
    <div className="
      mt-3
      h-2
      overflow-hidden
      rounded-full
      bg-[var(--surface)]
    ">
      <div
        className="
          h-full
          rounded-full
          bg-gradient-to-r
          from-[var(--brand-primary)]
          to-blue-500
          transition-all
          duration-500
        "
        style={{
          width: `${safeValue}%`,
        }}
      />
    </div>
  );
}

/* ======================================================
   METRIC CARD
====================================================== */

function MetricCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  tone: "blue" | "amber";
}) {
  const styles = {
    blue: {
      icon:
        "border-blue-200 bg-blue-50 text-blue-600",
    },

    amber: {
      icon:
        "border-amber-200 bg-amber-50 text-amber-600",
    },
  };

  return (
    <div className="
      rounded-2xl
      border border-[var(--border-soft)]
      bg-[var(--surface)]
      p-3
      shadow-sm
    ">
      <div
        className={[
          "flex h-8 w-8",
          "items-center justify-center",
          "rounded-xl border",
          styles[tone].icon,
        ].join(" ")}
      >
        <Icon size={14} />
      </div>

      <p className="
        mt-2.5
        text-[9px]
        font-bold
        uppercase
        tracking-[0.12em]
        text-[var(--text-soft)]
      ">
        {label}
      </p>

      <p className="
        mt-1
        text-lg
        font-black
        text-[var(--fg)]
      ">
        {value}
      </p>
    </div>
  );
}

/* ======================================================
   READINESS ROW
====================================================== */

function ReadinessRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
}) {
  return (
    <div className="
      flex items-center
      justify-between
      rounded-xl
      border border-[var(--border-soft)]
      bg-[var(--surface-soft)]/50
      px-3 py-2
    ">
      <div className="
        flex items-center gap-2
      ">
        <Icon
          size={14}
          className="
            text-[var(--text-soft)]
          "
        />

        <span className="
          text-[10px]
          font-medium
          text-[var(--text-soft)]
        ">
          {label}
        </span>
      </div>

      <span className="
        text-xs
        font-black
        text-[var(--fg)]
      ">
        {value}
      </span>
    </div>
  );
}