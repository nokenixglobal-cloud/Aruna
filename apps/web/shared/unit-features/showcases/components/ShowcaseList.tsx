//=====================================================================
// apps\web\shared\unit-features\showcase\components\ShowcaseList.tsx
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
  Store,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import StatusPill from "@/components/ui/common/StatusPill";

import ShowcaseRow from "./ShowcaseRow";

import {
  DashboardContext,
} from "@/app/dashboard/_core/DashboardContext";

import type {
  Showcase,
  ShowcaseMode,
  ShowcaseWarehouseOption,
} from "../types/Showcases.types";

// =====================================================
// TYPES
// =====================================================

type ShowcaseListProps = {
  mode: ShowcaseMode;
  data: Showcase[];
  tenantName?: string | null;
  openList: boolean;
  onToggleList: () => void;
  loading: boolean;
  listTitle: string;
  entityLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  warehouses: ShowcaseWarehouseOption[];
  onAdd: () => void;
  onEdit: (item: Showcase) => void;
  onDelete: (id: string) => void;
  onToggle?: (id: string) => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function ShowcaseList({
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
  warehouses,
  onAdd,
  onEdit,
  onDelete,
  onToggle,
}: ShowcaseListProps) {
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

          {/* Showcase Icon */}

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
            <Store
              size={18}
              strokeWidth={1.8}
            />
          </span>

          {/* Daftar Etalase */}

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

          {/* Nama Entity */}

          <span
            className="
              min-w-0
              truncate
              text-base
              text-[var(--text-soft)]
            "
            title={
              displayEntityLabel
            }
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
                Etalase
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
                    Memuat data etalase...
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
                    <Store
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
                    <ShowcaseRow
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
                      warehouses={
                        warehouses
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
        title="Kelola etalase"
        description={`Tambahkan dan kelola etalase untuk ${displayEntityLabel}.`}
        action={
          <ActionButton
            icon={Plus}
            onClick={onAdd}
            disabled={!canAdd}
            size="sm"
          >
            Tambah Etalase
          </ActionButton>
        }
      />
    </div>
  );
}