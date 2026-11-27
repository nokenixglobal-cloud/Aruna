// ======================================================
// apps/web/shared/unit-features/brands/components/BrandList.tsx
// ======================================================

"use client";

import {
  Plus,
  Sparkles,
  Tags,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import EmptyState from "@/components/ui/common/EmptyState";
import StatusPill from "@/components/ui/common/StatusPill";

import BrandRow from "./BrandRow";

import type {
  Brand,
  BrandsMode,
} from "../types/Brands.types";

// =====================================================
// TYPES
// =====================================================

type BrandListProps = {
  data: Brand[];
  mode: BrandsMode;

  openList: boolean;
  onToggleList: () => void;

  listTitle: string;

  emptyTitle: string;
  emptyDescription: string;

  loading: boolean;
  tenantName?: string | null;
  tenantId?: string;
  unitUuid?: string;

  entityLabel?: string;

  hasDefaultConfiguration?: boolean;

  onAdd: () => void;
  onUseDefault: () => void;

  onEdit: (
    item: Brand,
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

export default function BrandList({
  data,
  mode,

  openList,
  onToggleList,

  listTitle,

  emptyTitle,
  emptyDescription,

  loading,
  tenantName,
  tenantId,
  unitUuid,

  entityLabel = "Unit Usaha",

  hasDefaultConfiguration = false,

  onAdd,
  onUseDefault,

  onEdit,
  onDelete,
  onToggle,
}: BrandListProps) {
  const isMaster =
    mode === "SYSTEM";

  const isTenant =
    mode === "TENANT";

  const isUnit =
    mode === "UNIT";

  // ===================================================
  // ACTION STATE
  // ===================================================

  const canAdd =
    !loading &&
    (!isTenant ||
      Boolean(tenantId)) &&
    (!isUnit ||
      Boolean(unitUuid));

  const showDefaultButton =
    !isMaster &&
    (
      (isTenant &&
        Boolean(tenantId)) ||
      (isUnit &&
        Boolean(unitUuid))
    ) &&
    !hasDefaultConfiguration;

  const addButtonLabel =
    "Tambah Brand";

  // ===================================================
  // STATISTICS
  // ===================================================

  const total =
    data.length;

  const active =
    data.filter(
      (item) =>
        item.is_active !== false,
    ).length;

  // ===================================================
  // ENTITY LABEL
  // ===================================================

  const displayEntityLabel =
    isMaster
      ? "Master"
      : entityLabel;

  // ===================================================
  // DEFAULT LABEL
  // ===================================================

  const defaultButtonLabel =
    "Default Master";

  const defaultActiveText =
    isTenant
      ? "Konfigurasi master brand aktif untuk tenant"
      : "Konfigurasi master brand aktif untuk unit";

  const defaultInactiveText =
    isTenant
      ? "Default master brand belum digunakan"
      : "Default master brand belum digunakan untuk unit";

  const defaultActiveDescription =
    isTenant
      ? "Anda tetap dapat menambahkan brand custom tenant."
      : "Anda tetap dapat menambahkan brand custom unit.";

  const defaultInactiveDescription =
    isTenant
      ? "Gunakan default master atau tambahkan brand custom tenant."
      : "Gunakan default master atau tambahkan brand custom unit.";

  return (
    <div className="space-y-3">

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

          {/* Brand Icon */}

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
            <Tags
              size={18}
              strokeWidth={1.8}
            />
          </span>

          {/* Daftar Brand */}

          <span
            className="
              shrink-0
              whitespace-nowrap
              text-base
              font-semibold
              text-[var(--fg)]
            "
          >
            {listTitle}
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
            {displayEntityLabel}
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
                Brand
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
                active={
                  active > 0
                }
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

            {/* =================================================
                EMPTY STATE
            ================================================= */}

            {data.length === 0 ? (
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

                      <Tags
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
                  title={
                    emptyTitle
                  }
                  description={
                    emptyDescription
                  }
                />
              </GlassCard>
            ) : (

              /* =================================================
                 DATA LIST
              ================================================= */

              <div className="space-y-0">
                {data.map(
                  (
                    item,
                    index,
                  ) => (
                    <BrandRow
                      key={
                        item.id
                      }
                      item={
                        item
                      }
                      index={
                        index
                      }
                      mode={
                        mode
                      }
                      onEdit={
                        onEdit
                      }
                      onToggle={
                        onToggle
                      }
                      onDelete={
                        onDelete
                      }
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
          <Sparkles
            size={16}
            strokeWidth={1.8}
          />
        }
        title={
          isMaster
            ? "Kelola master brand"
            : hasDefaultConfiguration
              ? defaultActiveText
              : defaultInactiveText
        }
        description={
          isMaster
            ? "Tambahkan dan kelola master brand sistem."
            : hasDefaultConfiguration
              ? defaultActiveDescription
              : defaultInactiveDescription
        }
        action={
          <>
            {/* Default Master — TENANT + UNIT */}
            {showDefaultButton && (
              <ActionButton
                variant="outline"
                className="min-w-[140px] justify-center"
                onClick={onUseDefault}
                disabled={
                  loading ||
                  (isTenant
                    ? !tenantId
                    : !unitUuid)
                }
                size="sm"
              >
                {loading
                  ? "Memproses..."
                  : defaultButtonLabel}
              </ActionButton>
            )}

            {/* Add Custom Brand */}
            <ActionButton
              icon={Plus}
              onClick={onAdd}
              disabled={!canAdd}
              size="sm"
            >
              {addButtonLabel}
            </ActionButton>
          </>
        }
      />
    </div>
  );
}

