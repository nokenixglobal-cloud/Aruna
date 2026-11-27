//======================================================
// apps/web/shared/unit-features/products/product-variants/components/VariantSummary.tsx
//======================================================

"use client";

import {
  AlertTriangle,
  Boxes,
  Package,
  Wallet,
} from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";

import type { ProductVariantStats } from "../types/productVariants.types";
import {
  formatNumber,
  formatRupiah,
} from "../utils/productVariants.utils";

/* ======================================================
   TYPES
====================================================== */

interface VariantSummaryProps {
  stats: ProductVariantStats;
}

/* ======================================================
   COMPONENT
====================================================== */

export default function VariantSummary({
  stats,
}: VariantSummaryProps) {
  const {
    totalVariant,
    totalStock,
    minPrice,
    maxPrice,
    incompleteCount,
  } = stats;

  const priceLabel =
    minPrice > 0 || maxPrice > 0
      ? `${formatRupiah(minPrice)} - ${formatRupiah(maxPrice)}`
      : "Rp 0";

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <TitanSummaryCard
        icon={Boxes}
        label="Total Variant"
        value={String(totalVariant)}
        tone="primary"
      />

      <TitanSummaryCard
        icon={Package}
        label="Total Stock"
        value={formatNumber(totalStock)}
        tone="blue"
      />

      <TitanSummaryCard
        icon={Wallet}
        label="Harga Range"
        value={priceLabel}
        tone="emerald"
      />

      <TitanSummaryCard
        icon={AlertTriangle}
        label="Belum Lengkap"
        value={String(incompleteCount)}
        tone={incompleteCount > 0 ? "amber" : "emerald"}
      />
    </div>
  );
}

/* ======================================================
   TITAN SUMMARY CARD
====================================================== */

function TitanSummaryCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  tone: "primary" | "blue" | "emerald" | "amber";
}) {
  const styles = {
    primary: {
      wrapper:
        "from-[var(--brand-primary-soft)]/70 to-[var(--surface)]",
      icon: "border-[var(--brand-primary)]/15 bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]",
      glow: "bg-[var(--brand-primary)]/10",
    },

    blue: {
      wrapper:
        "from-blue-50/80 to-[var(--surface)]",
      icon:
        "border-blue-200 bg-blue-50 text-blue-600",
      glow: "bg-blue-400/10",
    },

    emerald: {
      wrapper:
        "from-emerald-50/80 to-[var(--surface)]",
      icon:
        "border-emerald-200 bg-emerald-50 text-emerald-600",
      glow: "bg-emerald-400/10",
    },

    amber: {
      wrapper:
        "from-amber-50/80 to-[var(--surface)]",
      icon:
        "border-amber-200 bg-amber-50 text-amber-600",
      glow: "bg-amber-400/10",
    },
  };

  const style = styles[tone];

  return (
    <div
      className={[
        "group relative overflow-hidden rounded-3xl",
        "border border-[var(--border-soft)]",
        "bg-gradient-to-br",
        style.wrapper,
        "p-4 md:p-5",
        "shadow-[0_12px_35px_rgba(15,23,42,0.045)]",
        "transition-all duration-200",
        "hover:-translate-y-0.5 hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)]",
      ].join(" ")}
    >
      {/* Ambient glow */}

      <div
        className={[
          "pointer-events-none absolute -right-8 -top-8",
          "h-24 w-24 rounded-full blur-2xl",
          "transition-transform duration-300",
          "group-hover:scale-125",
          style.glow,
        ].join(" ")}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--text-soft)]">
            {label}
          </p>

          <p
            className={[
              "mt-2 font-black tracking-tight text-[var(--fg)]",
              value.length > 18
                ? "text-sm leading-6"
                : "text-2xl",
            ].join(" ")}
          >
            {value}
          </p>
        </div>

        <div
          className={[
            "flex h-10 w-10 shrink-0 items-center justify-center",
            "rounded-2xl border shadow-sm",
            "transition-transform duration-200",
            "group-hover:scale-105",
            style.icon,
          ].join(" ")}
        >
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
}

