//==========================================================================
// apps/web/shared/unit-features/products/product-form/ProductFormFooter.tsx
//==========================================================================

"use client";

import {
  Check,
  Loader2,
  Save,
  Sparkles,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";

type ProductCreateFooterProps = {
  completed: number;
  total: number;
  percentage: number;

  loading: boolean;

  onSubmit: () => void;
};

export default function ProductCreateFooter({
  completed,
  total,
  percentage,
  loading,
  onSubmit,
}: ProductCreateFooterProps) {
  const safePercentage = Math.min(
    100,
    Math.max(0, percentage),
  );

  const isComplete =
    safePercentage >= 100;

  return (
    <div
      className="
        sticky
        bottom-4
        z-30
        mt-6
      "
    >
      <GlassCard
        className="
          border-[var(--border-soft)]
          bg-[var(--card)]
          px-3
          py-4
          shadow-lg
          backdrop-blur-xl
          sm:py-5
        "
      >
        <div
          className="
            flex
            items-center
            justify-between
            gap-3
          "
        >

          {/* =================================================
              PROGRESS INFO
          ================================================= */}

          <div
            className="
              hidden
              min-w-0
              items-center
              gap-2.5
              sm:flex
            "
          >
            {/* Progress Icon */}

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
              {isComplete ? (
                <Check
                  size={16}
                  strokeWidth={2.5}
                />
              ) : (
                <Sparkles
                  size={16}
                  strokeWidth={1.8}
                />
              )}
            </span>

            {/* Progress Text */}

            <div className="min-w-0">
              <p
                className="
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {isComplete
                  ? "Form lengkap"
                  : "Kelengkapan produk"}
              </p>

              <p
                className="
                  mt-0.5
                  text-[10px]
                  leading-4
                  text-[var(--text-soft)]
                "
              >
                {completed} dari {total} field utama
                selesai
              </p>
            </div>

            {/* Percentage */}

            <span
              className="
                ml-1
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-2
                py-1
                text-[10px]
                font-bold
                tabular-nums
                text-[var(--fg)]
              "
            >
              {safePercentage}%
            </span>
          </div>

          {/* =================================================
              MOBILE PROGRESS
          ================================================= */}

          <div
            className="
              flex
              min-w-0
              items-center
              gap-2
              sm:hidden
            "
          >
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
              {isComplete ? (
                <Check
                  size={16}
                  strokeWidth={2.5}
                />
              ) : (
                <span
                  className="
                    text-[10px]
                    font-bold
                    tabular-nums
                  "
                >
                  {safePercentage}%
                </span>
              )}
            </span>

            <div className="min-w-0">
              <p
                className="
                  truncate
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {isComplete
                  ? "Form lengkap"
                  : "Kelengkapan produk"}
              </p>

              <p
                className="
                  truncate
                  text-[10px]
                  leading-4
                  text-[var(--text-soft)]
                "
              >
                {completed}/{total} field selesai
              </p>
            </div>
          </div>

          {/* =================================================
              ACTION BUTTONS
          ================================================= */}

          <div
            className="
              ml-auto
              flex
              w-auto
              shrink-0
              items-center
              justify-end
              gap-2
            "
          >

            {/* SAVE */}

            <button
              type="button"
              disabled={loading}
              onClick={onSubmit}
              className="
                inline-flex
                h-10
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-[var(--brand-primary)]
                px-4
                text-xs
                font-semibold
                text-white
                shadow-sm
                transition-all
                hover:brightness-95
                active:scale-[0.98]
                disabled:cursor-not-allowed
                disabled:opacity-60
                sm:min-w-[150px]
                sm:px-5
              "
            >
              {loading ? (
                <>
                  <Loader2
                    size={15}
                    className="animate-spin"
                  />

                  <span>
                    Menyimpan...
                  </span>
                </>
              ) : (
                <>
                  <Save
                    size={15}
                    strokeWidth={2}
                  />

                  <span>
                    Simpan Produk
                  </span>
                </>
              )}
            </button>

          </div>
        </div>
      </GlassCard>
    </div>
  );
}
