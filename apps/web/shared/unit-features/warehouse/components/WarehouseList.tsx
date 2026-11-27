//=====================================================================
// apps\web\shared\unit-features\warehouse\components\WarehouseList.tsx
//=====================================================================

"use client";

import {
  useContext,
} from "react";

import {
  ChevronDown,
  ChevronRight,
  Plus,
  Sparkles,
  Warehouse as WarehouseIcon,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import StatusPill from "@/components/ui/common/StatusPill";

import WarehouseRow from "./WarehouseRow";

import {
  DashboardContext,
} from "@/app/dashboard/_core/DashboardContext";

import type {
  Warehouse,
  WarehouseMode,
} from "../types/Warehouses.types";

// =====================================================
// TYPES
// =====================================================

type WarehouseListProps = {
  mode: WarehouseMode;
  data: Warehouse[];
  tenantName?: string | null;
  openList: boolean;
  onToggleList: () => void;
  loading: boolean;
  listTitle: string;
  entityLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  productUnits: {
    value: string;
    label: string;
  }[];
  onAdd: () => void;
  onEdit: (item: Warehouse) => void;
  onDelete: (id: string) => void;
  onToggle?: (id: string) => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function WarehouseList({
  mode,
  data,
  tenantName = null, 
  openList,
  onToggleList,
  loading,
  listTitle,
  entityLabel,
  emptyTitle,
  emptyDescription,
  productUnits,
  onAdd,
  onEdit,
  onDelete,
  onToggle,
}: WarehouseListProps) {
  const {
    activeUnit,
  } = useContext(
    DashboardContext,
  );

  const displayEntityLabel =
    mode === "UNIT"
      ? activeUnit?.nama_unit ||
        entityLabel
      : mode === "TENANT"
        ? tenantName ||
          entityLabel
        : entityLabel;

  const total =
    data.length;

  const active =
    data.filter(
      (item) =>
        item.is_active !== false,
    ).length;

  const canAdd =
    !loading;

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
            HEADER — SINGLE ROW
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

          {/* Warehouse Icon */}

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
            <WarehouseIcon
              size={18}
              strokeWidth={1.8}
            />
          </span>

          {/* Daftar Gudang */}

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

          {/* Nama Unit */}

          <span
            className="
              min-w-0
              truncate
              text-base
              text-[var(--text-soft)]
            "
            title={displayEntityLabel}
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
                Gudang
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
            CONTENT
        ================================================= */}

        {openList && (
          <div
            className="
              border-t
              border-[var(--border-soft)]
            "
          >
            {/* =================================================
                LOADING
            ================================================= */}

            {loading ? (
              <div
                className="
                  flex
                  min-h-[180px]
                  items-center
                  justify-center
                  px-5
                  py-10
                "
              >
                <div className="text-center">
                  <div
                    className="
                      mx-auto
                      h-7
                      w-7
                      animate-spin
                      rounded-full
                      border-2
                      border-[var(--border-soft)]
                      border-t-[var(--primary)]
                    "
                  />

                  <p
                    className="
                      mt-4
                      text-sm
                      font-medium
                      text-[var(--fg)]
                    "
                  >
                    Memuat data gudang...
                  </p>
                </div>
              </div>
            ) : data.length === 0 ? (
              <div
                className="
                  px-4
                  py-8
                  sm:px-5
                "
              >
                <EmptyState
                  variant="compact"
                  className="py-8"
                  icon={
                    <WarehouseIcon
                      size={28}
                      strokeWidth={1.5}
                      className="text-[var(--primary)]"
                    />
                  }
                  title={
                    emptyTitle
                  }
                  description={
                    emptyDescription
                  }
                />
              </div>
            ) : (
              <div
                className="
                  space-y-3
                  p-3
                  sm:p-4
                "
              >
                {data.map(
                  (
                    item,
                    index,
                  ) => (
                    <WarehouseRow
                      key={
                        item.id
                      }
                      mode={
                        mode
                      }
                      item={
                        item
                      }
                      index={
                        index
                      }
                      productUnits={
                        productUnits
                      }
                      onEdit={
                        onEdit
                      }
                      onDelete={
                        onDelete
                      }
                      onToggle={
                        onToggle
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
        title="Kelola gudang"
        description={`Tambahkan dan kelola gudang untuk ${displayEntityLabel}.`}
        action={
          <ActionButton
            icon={Plus}
            onClick={onAdd}
            disabled={!canAdd}
            size="sm"
          >
            Tambah Gudang
          </ActionButton>
        }
      />
    </div>
  );
}