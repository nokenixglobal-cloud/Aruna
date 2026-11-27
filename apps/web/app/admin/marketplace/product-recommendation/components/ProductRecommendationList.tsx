
// ======================================================
// apps\web\app\admin\marketplace\product-recommendation\components\ProductRecommendationList.tsx
// ======================================================

"use client";

import {
  ChevronDown,
  ChevronRight,
  Plus,
  Sparkles,
  WandSparkles,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import EmptyState from "@/components/ui/common/EmptyState";
import StatusPill from "@/components/ui/common/StatusPill";

import ProductRecommendationRow from "./ProductRecommendationRow";

import type {
  ProductRecommendation,
} from "../types/ProductRecommendation.types";

// =====================================================
// TYPES
// =====================================================

type ProductRecommendationListProps = {
  data?: ProductRecommendation[] | null;

  openList: boolean;

  onToggleList: () => void;

  loading: boolean;

  onAdd: () => void;

  onEdit: (
    item: ProductRecommendation,
  ) => void;

  onDelete: (
    id: string,
  ) => void;

  onToggle: (
    id: string,
  ) => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductRecommendationList({
  data,
  openList,
  onToggleList,
  loading,
  onAdd,
  onEdit,
  onDelete,
  onToggle,
}: ProductRecommendationListProps) {
  const items = data ?? [];

  // ===================================================
  // STATISTICS
  // ===================================================

  const total = items.length;

  const active = items.filter(
    (item) => item.is_active !== false,
  ).length;

  return (
    <div
      className="
        space-y-3
        px-2
        pb-24
      "
    >
      {/* =================================================
          LIST CARD
      ================================================= */}

      <GlassCard
        className="
          overflow-hidden
          border-[var(--border-soft)]
          bg-[var(--card)]
          shadow-[0_10px_35px_rgba(0,0,0,0.04)]
        "
      >
        {/* =================================================
            LIST HEADER
        ================================================= */}

        <button
          type="button"
          onClick={onToggleList}
          aria-expanded={openList}
          className="
            flex
            w-full
            items-center
            gap-3
            px-4
            py-4
            text-left
            transition-colors
            duration-200
            hover:bg-[var(--surface-soft)]
            sm:px-5
          "
        >
          {/* Toggle */}

          <span
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--surface-soft)]
              text-[var(--primary)]
            "
          >
            {openList ? (
              <ChevronDown
                size={17}
                strokeWidth={2}
              />
            ) : (
              <ChevronRight
                size={17}
                strokeWidth={2}
              />
            )}
          </span>

          {/* Recommendation Icon */}

          <span
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <Sparkles
              size={18}
              strokeWidth={1.8}
            />
          </span>

          {/* Title */}

          <span
            className="
              shrink-0
              whitespace-nowrap
              text-base
              font-semibold
              text-[var(--fg)]
            "
          >
            Pengaturan Rekomendasi
          </span>

          {/* Separator */}

          <span
            className="
              shrink-0
              text-base
              text-[var(--text-soft)]
            "
          >
            |
          </span>

          {/* Entity */}

          <span
            className="
              min-w-0
              truncate
              text-base
              text-[var(--text-soft)]
            "
          >
            Product Recommendation
          </span>

          {/* Statistics */}

          <div
            className="
              ml-auto
              flex
              shrink-0
              items-center
              gap-4
              sm:gap-6
            "
          >
            {/* Total */}

            <div
              className="
                flex
                items-center
                gap-1.5
                whitespace-nowrap
              "
            >
              <span
                className="
                  text-base
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {total}
              </span>

              <span
                className="
                  text-sm
                  text-[var(--text-soft)]
                "
              >
                Setting
              </span>
            </div>

            {/* Active */}

            <div
              className="
                flex
                items-center
                gap-2
                whitespace-nowrap
              "
            >
              <span
                className="
                  text-base
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {active}
              </span>

              <StatusPill
                active={active > 0}
                size="sm"
              />
            </div>
          </div>
        </button>

        {/* =================================================
            LIST CONTENT
        ================================================= */}

        {openList && (
          <div
            className="
              border-t
              border-[var(--border-soft)]
              px-4
              py-4
              sm:px-5
            "
          >
            {items.length === 0 ? (
              <GlassCard
                className="
                  overflow-hidden
                  border-[var(--border-soft)]
                  bg-[var(--card)]
                "
              >
                <EmptyState
                  variant="compact"
                  className="py-4"
                  icon={
                    <div
                      className="
                        relative
                        flex
                        h-12
                        w-12
                        items-center
                        justify-center
                        rounded-2xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--surface-soft)]
                        shadow-sm
                      "
                    >
                      <span
                        className="
                          pointer-events-none
                          absolute
                          inset-0
                          rounded-2xl
                          bg-[var(--brand-primary-soft)]
                          opacity-30
                          blur-xl
                        "
                      />

                      <Sparkles
                        size={23}
                        strokeWidth={1.5}
                        className="
                          relative
                          z-10
                          text-[var(--primary)]
                        "
                      />
                    </div>
                  }
                  title="Belum ada pengaturan rekomendasi"
                  description="Tambahkan pengaturan untuk menentukan bagaimana produk direkomendasikan di marketplace."
                />
              </GlassCard>
            ) : (
              <div className="space-y-0">
                {items.map(
                  (item, index) => (
                    <ProductRecommendationRow
                      key={item.id}
                      item={item}
                      index={index}
                      onEdit={onEdit}
                      onToggle={onToggle}
                      onDelete={onDelete}
                    />
                  ),
                )}
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* =================================================
          STICKY ACTION CARD
      ================================================= */}

      <StickyActionCard
        icon={
          <WandSparkles
            size={16}
            strokeWidth={1.8}
          />
        }
        title="Kelola rekomendasi produk"
        description="Atur metode rekomendasi produk yang digunakan di marketplace."
        action={
          <ActionButton
            icon={Plus}
            onClick={onAdd}
            disabled={loading}
            size="sm"
          >
            Tambah Pengaturan
          </ActionButton>
        }
      />
    </div>
  );
}
