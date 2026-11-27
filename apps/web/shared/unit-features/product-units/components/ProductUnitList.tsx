// ======================================================
// apps/web/shared/unit-features/product-units/components/ProductUnitList.tsx
// ======================================================

"use client";

import {
  useContext,
} from "react";

import {
  ChevronDown,
  ChevronRight,
  Plus,
  Ruler,
  Sparkles,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import EmptyState from "@/components/ui/common/EmptyState";
import StatusPill from "@/components/ui/common/StatusPill";

import ProductUnitRow from "./ProductUnitRow";

import {
  DashboardContext,
} from "@/app/dashboard/_core/DashboardContext";

import type {
  ProductUnit,
  ProductUnitsMode,
} from "../types/ProductUnits.types";

// =====================================================
// TYPES
// =====================================================

type ProductUnitListProps = {
  data: ProductUnit[];
  mode: ProductUnitsMode;
  tenantName?: string | null;
  openList: boolean;
  onToggleList: () => void;

  listTitle?: string;
  entityLabel?: string;

  emptyTitle: string;
  emptyDescription: string;

  loading: boolean;

  tenantId?: string;
  unitUuid?: string;

  hasDefaultConfiguration?: boolean;

  onAdd: () => void;
  onUseDefault: () => void;

  onEdit: (
    item: ProductUnit,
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

export default function ProductUnitList({
  data,
  mode,
  tenantName = null,
  openList,
  onToggleList,

  listTitle,
  entityLabel,

  emptyTitle,
  emptyDescription,

  loading,

  tenantId,
  unitUuid,

  hasDefaultConfiguration = false,

  onAdd,
  onUseDefault,

  onEdit,
  onDelete,
  onToggle,
}: ProductUnitListProps) {
  const {
    activeUnit,
  } = useContext(
    DashboardContext,
  );

  const isSystem =
    mode === "SYSTEM";

  const isTenant =
    mode === "TENANT";

  const isUnit =
    mode === "UNIT";

  // ===================================================
  // ENTITY LABEL
  // ===================================================

  const resolvedEntityLabel =
    mode === "UNIT"
      ? activeUnit?.nama_unit ||
        entityLabel ||
        "Unit Usaha"
      : mode === "TENANT"
        ? tenantName ||
          entityLabel ||
          "Tenant"
        : entityLabel ||
          "Master";

  // ===================================================
  // ACTION STATE
  // ===================================================

  const canAdd =
    !loading &&
    (!isTenant ||
      Boolean(tenantId)) &&
    (!isUnit ||
      Boolean(unitUuid));

  // ===================================================
  // DEFAULT BUTTON
  //
  // TENANT:
  //   membutuhkan tenantId
  //
  // UNIT:
  //   membutuhkan unitUuid
  //
  // SYSTEM:
  //   tidak memiliki Default
  // ===================================================

  const hasDefaultTarget =
    isTenant
      ? Boolean(tenantId)
      : isUnit
        ? Boolean(unitUuid)
        : false;

  const showDefaultButton =
    (isTenant || isUnit) &&
    hasDefaultTarget &&
    !hasDefaultConfiguration;

  // ===================================================
  // DEFAULT DISABLED
  // ===================================================

  const defaultDisabled =
    loading ||
    !hasDefaultTarget;

  // ===================================================
  // ADD BUTTON LABEL
  // ===================================================

  const addButtonLabel =
    isSystem
      ? "Tambah Satuan"
      : "Tambah Product Unit";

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
          onClick={
            onToggleList
          }
          aria-expanded={
            openList
          }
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

          {/* Product Unit Icon */}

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
            <Ruler
              size={18}
              strokeWidth={1.8}
            />
          </span>

          {/* Daftar Satuan */}

          <span
            className="
              shrink-0
              whitespace-nowrap
              text-base
              font-semibold
              text-[var(--fg)]
            "
          >
            {listTitle ||
              (isSystem
                ? "Daftar Satuan"
                : "Daftar Product Unit")}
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

          {/* Nama Unit */}

          <span
            className="
              min-w-0
              truncate
              text-base
              text-[var(--text-soft)]
            "
          >
            {resolvedEntityLabel}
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
                Satuan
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
                  className="py-6"
                  icon={
                    <div
                      className="
                        relative
                        flex
                        h-10
                        w-10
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

                      <Ruler
                        size={21}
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
              <div className="space-y-0">
                {data.map(
                  (
                    item,
                    index,
                  ) => (
                    <ProductUnitRow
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
      
      <StickyActionCard
        icon={
          <Sparkles
            size={16}
            strokeWidth={1.8}
          />
        }
        title="Kelola satuan produk"
        description="Gunakan default sistem atau tambahkan satuan custom."
        action={
          <>
            {showDefaultButton && (
              <ActionButton
                variant="outline"
                className="
                  min-w-[120px]
                  justify-center
                "
                onClick={onUseDefault}
                disabled={defaultDisabled}
                size="sm"
              >
                {loading
                  ? "Memproses..."
                  : "Default"}
              </ActionButton>
            )}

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