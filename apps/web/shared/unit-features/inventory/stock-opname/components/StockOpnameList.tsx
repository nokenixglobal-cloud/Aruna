//=================================================================================
// apps/web/shared/unit-features/inventory/stock-opname/components/StockOpnameList.tsx
//=================================================================================

"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  ClipboardCheck,
  ClipboardList,
  Eye,
  FileCheck2,
  Package,
  RefreshCcw,
  Warehouse,
  X,
} from "lucide-react";

import StockOpnameFilters from "./StockOpnameFilters";
import StockOpnameHeader from "./StockOpnameHeader";
import StockOpnameTable from "./StockOpnameTable";

import type {
  StockOpname,
  StockOpnameProps,
  StockOpnameRange,
} from "../types/stock-opname.types";

import { useStockOpname } from "../hooks/useStockOpname";

import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import StatusPill from "@/components/ui/common/StatusPill";

export default function StockOpnameList({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint,
  onSuccess,
}: StockOpnameProps) {
  const {
    data,
    meta,
    warehouses,

    range,
    setRange,

    warehouseId,
    setWarehouseId,

    status,
    setStatus,

    search,
    setSearch,

    page,
    setPage,

    loading,
    refreshing,
    submitting,
    loadingWarehouses,

    error,

    refresh,
    resetFilters,

    finalize,
    remove,
  } = useStockOpname({
    mode,
    tenantId,
    unitUuid,
    apiEndpoint,
    onSuccess,
  });

  const [
    selectedOpname,
    setSelectedOpname,
  ] = useState<StockOpname | null>(
    null,
  );

  // ============================================================================
  // SUMMARY
  // ============================================================================

  const summary = useMemo(() => {
    const totalOpname =
      data.length;

    const draftOpname =
      data.filter(
        (item) =>
          item.status ===
          "draft",
      ).length;

    const finalizedOpname =
      data.filter(
        (item) =>
          item.status ===
          "finalized",
      ).length;

    const totalDifference =
      data.reduce(
        (sum, opname) => {
          const difference =
            (
              opname.items ??
              []
            ).reduce(
              (
                itemSum,
                item,
              ) => {
                const counted =
                  Number(
                    item.counted_qty ??
                      0,
                  );

                const system =
                  Number(
                    item.system_qty ??
                      0,
                  );

                return (
                  itemSum +
                  (
                    Number.isFinite(
                      Number(
                        item.difference_qty,
                      ),
                    )
                      ? Number(
                          item.difference_qty,
                        )
                      : counted -
                        system
                  )
                );
              },
              0,
            );

          return (
            sum + difference
          );
        },
        0,
      );

    return {
      totalOpname,
      draftOpname,
      finalizedOpname,
      totalDifference,
    };
  }, [data]);

  // ============================================================================
  // FILTER STATE
  // ============================================================================

  const hasFilter =
    !!search ||
    !!warehouseId ||
    !!status ||
    range !== "30d";

  const hasData =
    data.length > 0;

  // ============================================================================
  // WAREHOUSE NAME
  // ============================================================================

  const getWarehouseName = (
    id?: string,
  ) => {
    if (!id) {
      return "-";
    }

    return (
      warehouses.find(
        (warehouse) =>
          warehouse.id === id,
      )?.name ?? id
    );
  };

  // ============================================================================
  // CREATE
  // ============================================================================

  const handleCreate = () => {
    window.location.href =
      `${window.location.pathname}/create`;
  };

  // ============================================================================
  // VIEW
  // ============================================================================

  const handleView = (
    opname: StockOpname,
  ) => {
    setSelectedOpname(opname);
  };

  // ============================================================================
  // FINALIZE
  // ============================================================================

  const handleFinalize =
    async (
      opname: StockOpname,
    ) => {
      const confirmed =
        window.confirm(
          "Apakah stock opname ini ingin difinalisasi? Setelah finalized, data tidak dapat diubah.",
        );

      if (!confirmed) {
        return;
      }

      try {
        await finalize(
          opname.id,
        );

        onSuccess?.();
      } catch {
        // Error sudah ditangani hook.
      }
    };

  // ============================================================================
  // DELETE
  // ============================================================================

  const handleDelete =
    async (
      opname: StockOpname,
    ) => {
      const confirmed =
        window.confirm(
          "Apakah stock opname ini ingin dihapus?",
        );

      if (!confirmed) {
        return;
      }

      try {
        await remove(
          opname.id,
        );

        onSuccess?.();

        if (
          selectedOpname?.id ===
          opname.id
        ) {
          setSelectedOpname(null);
        }
      } catch {
        // Error sudah ditangani hook.
      }
    };

  // ============================================================================
  // EDIT
  // ============================================================================

  const handleEdit = (
    opname: StockOpname,
  ) => {
    window.location.href =
      `${window.location.pathname}/${opname.id}/edit`;
  };

  // ============================================================================
  // PAGINATION
  // ============================================================================

  const totalPages =
    Number(
      meta.total_pages ?? 0,
    );

  const totalItems =
    Number(
      meta.total ?? 0,
    );

  const startItem =
    totalItems === 0
      ? 0
      : (
          (page - 1) * 20
        ) + 1;

  const endItem =
    Math.min(
      page * 20,
      totalItems,
    );

  // ============================================================================
  // DETAIL TOTALS
  // ============================================================================

  const selectedTotals =
    useMemo(() => {
      if (!selectedOpname) {
        return {
          system: 0,
          counted: 0,
          difference: 0,
        };
      }

      return (
        selectedOpname.items ??
        []
      ).reduce(
        (result, item) => {
          const system =
            Number(
              item.system_qty ??
                0,
            );

          const counted =
            Number(
              item.counted_qty ??
                0,
            );

          const difference =
            Number.isFinite(
              Number(
                item.difference_qty,
              ),
            )
              ? Number(
                  item.difference_qty,
                )
              : counted -
                system;

          return {
            system:
              result.system +
              system,
            counted:
              result.counted +
              counted,
            difference:
              result.difference +
              difference,
          };
        },
        {
          system: 0,
          counted: 0,
          difference: 0,
        },
      );
    }, [
      selectedOpname,
    ]);

  return (
    <div className="space-y-6 pb-28">
      {/* =========================================================================
          HEADER
      ========================================================================= */}

			<StockOpnameHeader
				totalOpname={summary.totalOpname}
				draftOpname={summary.draftOpname}
				finalizedOpname={summary.finalizedOpname}
				totalDifference={summary.totalDifference}
			/>

      {/* =========================================================================
          FILTER
      ========================================================================= */}

      <StockOpnameFilters
        range={range as StockOpnameRange}
        warehouseId={warehouseId}
        status={status}
        search={search}
        warehouses={warehouses}
        loadingWarehouses={loadingWarehouses}
        onRangeChange={setRange}
        onWarehouseChange={setWarehouseId}
        onStatusChange={setStatus}
        onSearchChange={setSearch}
        onReset={resetFilters}
      />

      {/* =========================================================================
          ERROR
      ========================================================================= */}

      {error && (
        <div
          className="
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-red-200
            bg-red-50
            px-4
            py-3
            text-sm
            text-red-700
            dark:border-red-900/50
            dark:bg-red-950/20
            dark:text-red-300
          "
        >
          <RefreshCcw
            size={17}
            className="mt-0.5 shrink-0"
          />

          <div>
            <p className="font-semibold">
              Gagal memuat data
            </p>

            <p className="mt-0.5 text-xs opacity-80">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* =========================================================================
          REFRESHING
      ========================================================================= */}

      {refreshing && (
        <div
          className="
            flex
            items-center
            gap-2
            text-xs
            text-[var(--text-soft)]
          "
        >
          <RefreshCcw
            size={13}
            className="animate-spin"
          />

          Memperbarui data stock
          opname...
        </div>
      )}

      {/* =========================================================================
          MAIN CARD
      ========================================================================= */}

      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
          p-0
        "
      >
        {/* -----------------------------------------------------------------------
            CARD HEADER
        ----------------------------------------------------------------------- */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-4
            border-b
            border-[var(--border-soft)]
            px-6
            py-5
          "
        >
          <div className="flex items-start gap-3">
            <div
              className="
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                text-[var(--brand-primary)]
              "
            >
              <ClipboardCheck
                size={17}
              />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-[var(--fg)]">
                  Riwayat Stock Opname
                </h2>

                {totalItems > 0 && (
									<StatusPill status="success">
										{totalItems.toLocaleString("id-ID")} transaksi
									</StatusPill>
                )}
              </div>

              <p className="mt-0.5 text-xs text-[var(--text-soft)]">
                Riwayat pemeriksaan dan
                penyesuaian stok fisik
                terhadap stok sistem.
              </p>
            </div>
          </div>

          <ActionButton
            variant="outline"
            icon={
              <RefreshCcw
                size={15}
                className={
                  refreshing
                    ? "animate-spin"
                    : ""
                }
              />
            }
            onClick={refresh}
            disabled={
              loading ||
              refreshing
            }
          >
            Refresh
          </ActionButton>
        </div>

        {/* -----------------------------------------------------------------------
            CONTENT
        ----------------------------------------------------------------------- */}

        {loading && !hasData ? (
          <div className="px-6 py-16">
            <div className="flex flex-col items-center justify-center">
              <div
                className="
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-2xl
                  bg-[var(--surface-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <RefreshCcw
                  size={20}
                  className="animate-spin"
                />
              </div>

              <p className="mt-4 text-sm font-medium text-[var(--fg)]">
                Memuat stock opname...
              </p>

              <p className="mt-1 text-xs text-[var(--text-soft)]">
                Mengambil data pemeriksaan
                stok.
              </p>
            </div>
          </div>
        ) : !hasData ? (
          <div className="px-6 py-12">
            <EmptyState
              variant="compact"
              icon={
                <div
                  className="
                    flex
                    h-12
                    w-12
                    items-center
                    justify-center
                    rounded-2xl
                    bg-[var(--surface-soft)]
                    text-[var(--text-soft)]
                  "
                >
                  <ClipboardList
                    size={20}
                  />
                </div>
              }
              title={
                hasFilter
                  ? "Stock opname tidak ditemukan"
                  : "Belum ada stock opname"
              }
              description={
                hasFilter
                  ? "Tidak ada data yang sesuai dengan filter yang dipilih."
                  : "Belum ada pemeriksaan stok yang dibuat. Buat stock opname untuk mulai mencatat stok fisik."
              }
            />

            {hasFilter && (
              <div className="mt-5 flex justify-center">
                <ActionButton
                  variant="outline"
                  onClick={
                    resetFilters
                  }
                >
                  Reset Filter
                </ActionButton>
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 md:p-6">
            <StockOpnameTable
              data={data}
              loading={loading}
              submitting={submitting}
              onView={handleView}
              onEdit={handleEdit}
              onFinalize={handleFinalize}
              onDelete={handleDelete}
            />
          </div>
        )}

        {/* -----------------------------------------------------------------------
            PAGINATION
        ----------------------------------------------------------------------- */}

        {hasData &&
          totalPages > 1 && (
            <div
              className="
                flex
                flex-col
                gap-4
                border-t
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-6
                py-4
                sm:flex-row
                sm:items-center
                sm:justify-between
              "
            >
              <p className="text-xs text-[var(--text-soft)]">
                Menampilkan{" "}
                <span className="font-semibold text-[var(--fg)]">
                  {startItem}
                </span>{" "}
                sampai{" "}
                <span className="font-semibold text-[var(--fg)]">
                  {endItem}
                </span>{" "}
                dari{" "}
                <span className="font-semibold text-[var(--fg)]">
                  {totalItems}
                </span>{" "}
                transaksi
              </p>

              <div className="flex items-center gap-2">
                <ActionButton
                  variant="outline"
                  icon={
                    <ArrowLeft
                      size={15}
                    />
                  }
                  onClick={() =>
                    setPage(
                      page - 1,
                    )
                  }
                  disabled={
                    page <= 1 ||
                    loading
                  }
                >
                  Sebelumnya
                </ActionButton>

                <div
                  className="
                    rounded-lg
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    px-3
                    py-2
                    text-xs
                    font-medium
                    text-[var(--fg)]
                  "
                >
                  {page} /{" "}
                  {totalPages}
                </div>

                <ActionButton
                  variant="outline"
                  onClick={() =>
                    setPage(
                      page + 1,
                    )
                  }
                  disabled={
                    page >=
                      totalPages ||
                    loading
                  }
                >
                  Berikutnya
                </ActionButton>
              </div>
            </div>
          )}
      </GlassCard>

      {/* =========================================================================
          STICKY ACTION
      ========================================================================= */}

      <StickyActionCard
        icon={
          <ClipboardCheck
            size={16}
            strokeWidth={1.8}
          />
        }
        title="Kelola Stock Opname"
        description="Periksa stok fisik dan sesuaikan dengan stok yang tercatat di sistem."
        action={
          <ActionButton
            variant="primary"
            icon={
              <ClipboardCheck
                size={17}
              />
            }
            onClick={
              handleCreate
            }
            disabled={loading}
          >
            Buat Stock Opname
          </ActionButton>
        }
      />

      {/* =========================================================================
          DETAIL MODAL
      ========================================================================= */}

      {selectedOpname && (
        <div
          className="
            fixed
            inset-0
            z-50
            flex
            items-center
            justify-center
            bg-black/60
            p-4
            backdrop-blur-sm
          "
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setSelectedOpname(
                null,
              );
            }
          }}
        >
          <div
            className="
              flex
              max-h-[88vh]
              w-full
              max-w-5xl
              flex-col
              overflow-hidden
              rounded-3xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              shadow-2xl
            "
          >
            {/* -------------------------------------------------------------------
                MODAL HEADER
            ------------------------------------------------------------------- */}

            <div
              className="
                flex
                items-center
                justify-between
                gap-4
                border-b
                border-[var(--border-soft)]
                px-6
                py-5
              "
            >
              <div className="flex items-start gap-3">
                <div
                  className="
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-xl
                    bg-[var(--brand-primary-soft)]
                    text-[var(--brand-primary)]
                  "
                >
                  <Eye
                    size={18}
                  />
                </div>

                <div>
                  <h3 className="text-base font-semibold text-[var(--fg)]">
                    Detail Stock Opname
                  </h3>

                  <p className="mt-1 max-w-[320px] truncate text-xs text-[var(--text-soft)]">
                    {selectedOpname.id}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedOpname(
                    null,
                  )
                }
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-lg
                  text-[var(--text-soft)]
                  transition
                  hover:bg-[var(--surface-soft)]
                  hover:text-[var(--fg)]
                "
                aria-label="Tutup detail"
              >
                <X size={18} />
              </button>
            </div>

            {/* -------------------------------------------------------------------
                MODAL CONTENT
            ------------------------------------------------------------------- */}

            <div className="overflow-y-auto">
              <div className="space-y-6 p-6">
                {/* ================================================================
                    SUMMARY
                ================================================================ */}

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div
                    className="
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                      p-4
                    "
                  >
                    <div className="flex items-center gap-2">
                      <ClipboardList
                        size={15}
                        className="text-[var(--brand-primary)]"
                      />

                      <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--text-soft)]">
                        Tanggal
                      </p>
                    </div>

                    <p className="mt-2 text-sm font-semibold text-[var(--fg)]">
                      {selectedOpname.opname_date ||
                        "-"}
                    </p>
                  </div>

                  <div
                    className="
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                      p-4
                    "
                  >
                    <div className="flex items-center gap-2">
                      <Warehouse
                        size={15}
                        className="text-[var(--brand-primary)]"
                      />

                      <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--text-soft)]">
                        Gudang
                      </p>
                    </div>

                    <p className="mt-2 text-sm font-semibold text-[var(--fg)]">
                      {getWarehouseName(
                        selectedOpname.warehouse_id,
                      )}
                    </p>
                  </div>

                  <div
                    className="
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                      p-4
                    "
                  >
                    <div className="flex items-center gap-2">
                      <FileCheck2
                        size={15}
                        className="text-[var(--brand-primary)]"
                      />

                      <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--text-soft)]">
                        Status
                      </p>
                    </div>

                    <div className="mt-2">
											<StatusPill
												status={
													selectedOpname.status === "finalized"
														? "success"
														: "warning"
												}
											>
												{selectedOpname.status === "finalized"
													? "Finalized"
													: "Draft"}
											</StatusPill>
                    </div>
                  </div>

                  <div
                    className="
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                      p-4
                    "
                  >
                    <div className="flex items-center gap-2">
                      <Package
                        size={15}
                        className="text-[var(--brand-primary)]"
                      />

                      <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--text-soft)]">
                        Total Item
                      </p>
                    </div>

                    <p className="mt-2 text-sm font-semibold text-[var(--fg)]">
                      {(
                        selectedOpname.items
                          ?.length ??
                        0
                      ).toLocaleString(
                        "id-ID",
                      )}
                    </p>
                  </div>
                </div>

                {/* ================================================================
                    TOTALS
                ================================================================ */}

                <div
                  className="
                    grid
                    gap-3
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    p-4
                    sm:grid-cols-3
                  "
                >
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-[var(--text-soft)]">
                      Total Sistem
                    </p>

                    <p className="mt-1 text-lg font-bold text-[var(--fg)]">
                      {formatNumber(
                        selectedTotals.system,
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-[var(--text-soft)]">
                      Total Fisik
                    </p>

                    <p className="mt-1 text-lg font-bold text-[var(--fg)]">
                      {formatNumber(
                        selectedTotals.counted,
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-[var(--text-soft)]">
                      Total Selisih
                    </p>

                    <p
                      className={`
                        mt-1
                        text-lg
                        font-bold
                        ${
                          selectedTotals.difference >
                          0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : selectedTotals.difference <
                                0
                              ? "text-red-600 dark:text-red-400"
                              : "text-[var(--fg)]"
                        }
                      `}
                    >
                      {selectedTotals.difference >
                      0
                        ? "+"
                        : ""}
                      {formatNumber(
                        selectedTotals.difference,
                      )}
                    </p>
                  </div>
                </div>

                {/* ================================================================
                    NOTES
                ================================================================ */}

                {selectedOpname.notes && (
                  <div
                    className="
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                      p-4
                    "
                  >
                    <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--text-soft)]">
                      Catatan
                    </p>

                    <p className="mt-2 text-sm leading-6 text-[var(--fg)]">
                      {
                        selectedOpname.notes
                      }
                    </p>
                  </div>
                )}

                {/* ================================================================
                    ITEMS
                ================================================================ */}

                <div
                  className="
                    overflow-hidden
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                  "
                >
                  <div
                    className="
                      flex
                      items-center
                      gap-3
                      border-b
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                      px-4
                      py-4
                    "
                  >
                    <ClipboardList
                      size={16}
                      className="text-[var(--brand-primary)]"
                    />

                    <div>
                      <p className="text-sm font-semibold text-[var(--fg)]">
                        Detail Item
                      </p>

                      <p className="text-xs text-[var(--text-soft)]">
                        Perbandingan stok
                        sistem dan hasil
                        perhitungan fisik.
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                      <thead>
                        <tr
                          className="
                            border-b
                            border-[var(--border-soft)]
                            bg-[var(--surface-soft)]
                          "
                        >
                          <th className="px-4 py-3">
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-soft)]">
                              Produk
                            </span>
                          </th>

                          <th className="px-4 py-3">
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-soft)]">
                              Variant
                            </span>
                          </th>

                          <th className="px-4 py-3">
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-soft)]">
                              Satuan
                            </span>
                          </th>

                          <th className="px-4 py-3 text-right">
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-soft)]">
                              Sistem
                            </span>
                          </th>

                          <th className="px-4 py-3 text-right">
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-soft)]">
                              Fisik
                            </span>
                          </th>

                          <th className="px-4 py-3 text-right">
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-soft)]">
                              Selisih
                            </span>
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {(
                          selectedOpname.items ??
                          []
                        ).map(
                          (
                            item,
                          ) => {
                            const system =
                              Number(
                                item.system_qty ??
                                  0,
                              );

                            const counted =
                              Number(
                                item.counted_qty ??
                                  0,
                              );

                            const difference =
                              Number.isFinite(
                                Number(
                                  item.difference_qty,
                                ),
                              )
                                ? Number(
                                    item.difference_qty,
                                  )
                                : counted -
                                  system;

                            return (
                              <tr
                                key={
                                  item.id
                                }
                                className="
                                  border-b
                                  border-[var(--border-soft)]
                                  last:border-0
                                  transition-colors
                                  hover:bg-[var(--surface-soft)]
                                "
                              >
                                <td className="px-4 py-4">
                                  <div className="flex items-center gap-2">
                                    <Package
                                      size={
                                        14
                                      }
                                      className="shrink-0 text-[var(--brand-primary)]"
                                    />

                                    <div>
                                      <p className="text-sm font-medium text-[var(--fg)]">
                                        {item.product_id}
                                      </p>
                                    </div>
                                  </div>
                                </td>

                                <td className="px-4 py-4 text-sm text-[var(--fg)]">
                                  {item.variant_id ||
                                    "-"}
                                </td>

                                <td className="px-4 py-4 text-sm text-[var(--fg)]">
                                  -
                                </td>

                                <td className="px-4 py-4 text-right text-sm font-medium text-[var(--fg)]">
                                  {formatNumber(
                                    system,
                                  )}
                                </td>

                                <td className="px-4 py-4 text-right text-sm font-medium text-[var(--fg)]">
                                  {formatNumber(
                                    counted,
                                  )}
                                </td>

                                <td
                                  className={`
                                    px-4
                                    py-4
                                    text-right
                                    text-sm
                                    font-bold
                                    ${
                                      difference >
                                      0
                                        ? "text-emerald-600 dark:text-emerald-400"
                                        : difference <
                                            0
                                          ? "text-red-600 dark:text-red-400"
                                          : "text-[var(--text-soft)]"
                                    }
                                  `}
                                >
                                  {difference >
                                  0
                                    ? "+"
                                    : ""}
                                  {formatNumber(
                                    difference,
                                  )}
                                </td>
                              </tr>
                            );
                          },
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* -------------------------------------------------------------------
                MODAL FOOTER
            ------------------------------------------------------------------- */}

            <div
              className="
                flex
                justify-end
                border-t
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-6
                py-4
              "
            >
              <ActionButton
                variant="secondary"
                onClick={() =>
                  setSelectedOpname(
                    null,
                  )
                }
                icon={
                  <X size={16} />
                }
              >
                Tutup
              </ActionButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// FORMAT NUMBER
// ============================================================================

function formatNumber(
  value: number,
) {
  return new Intl.NumberFormat(
    "id-ID",
    {
      maximumFractionDigits: 3,
    },
  ).format(
    Number.isFinite(value)
      ? value
      : 0,
  );
}

