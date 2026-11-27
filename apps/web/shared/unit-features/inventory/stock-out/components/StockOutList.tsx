//===================================================================
// apps\web\shared\unit-features\inventory\stock-out\components\StockOutList.tsx
//===================================================================

"use client";

import {
  ArrowUpFromLine,
  ChevronLeft,
  ChevronRight,
  PackageSearch,
  Plus,
  Sparkles,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import StatusPill from "@/components/ui/common/StatusPill";

import StockOutFilters from "./StockOutFilters";
import StockOutHeader from "./StockOutHeader";
import StockOutTable from "./StockOutTable";

import type {
  StockOutMode,
  StockOutRange,
  StockOutMovement,
  StockOutWarehouse,
} from "../types/stock-out.types";

interface StockOutListProps {
  contextUuid: string;

  mode: StockOutMode;
  tenantId?: string;
  unitUuid?: string;

  data: StockOutMovement[];
  warehouses: StockOutWarehouse[];

  total: number;
  page: number;
  limit: number;
  totalPages: number;

  range: StockOutRange;
  onRangeChange: (
    value: StockOutRange
  ) => void;

  warehouseId: string;
  onWarehouseChange: (
    value: string
  ) => void;

  search: string;
  onSearchChange: (
    value: string
  ) => void;

  reason: string;
  onReasonChange: (
    value: string
  ) => void;

  onReset: () => void;
  onPageChange: (
    page: number
  ) => void;

  onCreate: () => void;
  onRefresh: () => void;

  loading?: boolean;
  loadingWarehouses?: boolean;

  listTitle?: string;
  entityLabel?: string;
}

export default function StockOutList({
  contextUuid,
  data,
  warehouses,
  total,
  page,
  limit,
  totalPages,
  range,
  onRangeChange,
  warehouseId,
  onWarehouseChange,
  search,
  onSearchChange,
  reason,
  onReasonChange,
  onReset,
  onPageChange,
  onRefresh,
  onCreate,
  loading = false,
  loadingWarehouses = false,
  listTitle = "Daftar Stock Out",
  entityLabel = "Inventory",
}: StockOutListProps) {
  const hasData =
    data.length > 0;

  const hasFilter =
    Boolean(search) ||
    Boolean(warehouseId) ||
    Boolean(reason) ||
    range !== "30d";

  const from =
    total === 0
      ? 0
      : (page - 1) * limit + 1;

  const to =
    total === 0
      ? 0
      : Math.min(
          page * limit,
          total
        );

  const canCreate =
    !loading;

  return (
    <div className="space-y-3">
      {/* =================================================
          HEADER & SUMMARY
      ================================================= */}

      <StockOutHeader
        contextUuid={
          contextUuid
        }
        onRefresh={
          onRefresh
        }
        refreshing={
          loading
        }
        data={data}
        total={total}
        warehouses={
          warehouses
        }
      />

      {/* =================================================
          FILTERS
      ================================================= */}

      <StockOutFilters
        search={
          search
        }
        onSearchChange={
          onSearchChange
        }
        range={
          range
        }
        onRangeChange={
          onRangeChange
        }
        warehouseId={
          warehouseId
        }
        onWarehouseChange={
          onWarehouseChange
        }
        reason={
          reason
        }
        onReasonChange={
          onReasonChange
        }
        warehouses={
          warehouses
        }
        onReset={
          onReset
        }
        loadingWarehouses={
          loadingWarehouses
        }
      />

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
            HEADER
        ================================================= */}

        <div
          className="
            flex
            items-center
            gap-3
            px-4
            py-4
            sm:px-5
          "
        >
          {/* Icon */}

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
            <ArrowUpFromLine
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
            title={
              entityLabel
            }
          >
            {entityLabel}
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
                Transaksi
              </span>
            </div>

            <div
              className="
                hidden
                items-center
                gap-2
                whitespace-nowrap
                sm:flex
              "
            >
              <StatusPill
                active={
                  total > 0
                }
                size="sm"
              />
            </div>
          </div>
        </div>

        {/* =================================================
            CONTENT
        ================================================= */}

        <div
          className="
            border-t
            border-[var(--border-soft)]
          "
        >
          {loading ? (
            <div
              className="
                flex
                min-h-[220px]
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
                  Memuat data Stock Out...
                </p>
              </div>
            </div>
          ) : !hasData ? (
            <div
              className="
                px-4
                py-8
                sm:px-5
              "
            >
              <EmptyState
                variant="compact"
                className="py-10"
                icon={
                  <div
                    className="
                      relative
                      flex
                      h-14
                      w-14
                      items-center
                      justify-center
                      rounded-2xl
                      border
                      border-[var(--brand-primary-soft)]
                      bg-[var(--brand-primary-soft)]
                      text-[var(--brand-primary)]
                    "
                  >
                    <PackageSearch
                      size={25}
                      strokeWidth={1.5}
                    />

                    <span
                      className="
                        absolute
                        -right-1
                        -top-1
                        flex
                        h-5
                        w-5
                        items-center
                        justify-center
                        rounded-full
                        bg-[var(--brand-primary)]
                        text-white
                        shadow-sm
                      "
                    >
                      <ArrowUpFromLine
                        size={10}
                        strokeWidth={2}
                      />
                    </span>
                  </div>
                }
                title={
                  hasFilter
                    ? "Tidak ada transaksi yang cocok"
                    : "Belum ada transaksi Stock Out"
                }
                description={
                  hasFilter
                    ? "Coba ubah kata pencarian atau filter untuk melihat transaksi lainnya."
                    : "Belum terdapat pengeluaran barang pada periode ini. Buat transaksi Stock Out untuk mulai mencatat barang keluar."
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
              <StockOutTable
                data={data}
                warehouses={
                  warehouses
                }
                total={total}
                loading={
                  loading
                }
              />
            </div>
          )}
        </div>
      </GlassCard>

      {/* =================================================
          PAGINATION
      ================================================= */}

      {!loading &&
        total > 0 && (
          <div
            className="
              flex
              flex-col
              gap-3
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              px-4
              py-3
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <p
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              Menampilkan{" "}
              <span
                className="
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {from}
              </span>{" "}
              sampai{" "}
              <span
                className="
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {to}
              </span>{" "}
              dari{" "}
              <span
                className="
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {total}
              </span>{" "}
              transaksi
            </p>

            <div className="flex items-center gap-2">
              <ActionButton
                variant="outline"
                size="sm"
                icon={
                  <ChevronLeft
                    size={15}
                  />
                }
                onClick={() =>
                  onPageChange(
                    page - 1
                  )
                }
                disabled={
                  page <= 1
                }
              >
                Sebelumnya
              </ActionButton>

              <div
                className="
                  inline-flex
                  h-9
                  min-w-9
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--brand-primary-soft)]
                  bg-[var(--brand-primary-soft)]
                  px-3
                  text-xs
                  font-semibold
                  text-[var(--brand-primary)]
                "
              >
                {page} /{" "}
                {totalPages}
              </div>

              <ActionButton
                variant="outline"
                size="sm"
                icon={
                  <ChevronRight
                    size={15}
                  />
                }
                onClick={() =>
                  onPageChange(
                    page + 1
                  )
                }
                disabled={
                  page >=
                  totalPages
                }
              >
                Berikutnya
              </ActionButton>
            </div>
          </div>
        )}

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
        title="Kelola Stock Out"
        description="Catat pengeluaran barang dari inventory."
        action={
          <ActionButton
            icon={Plus}
            onClick={
              onCreate
            }
            disabled={
              !canCreate
            }
            size="sm"
          >
            Buat Stock Out
          </ActionButton>
        }
      />
    </div>
  );
}

