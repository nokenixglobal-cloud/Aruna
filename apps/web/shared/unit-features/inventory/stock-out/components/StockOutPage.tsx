//===================================================================
// apps\web\shared\unit-features\inventory\stock-out\components\StockOutPage.tsx
//===================================================================

"use client";

import { useRouter } from "next/navigation";

import StockOutCreate from "./StockOutCreate";
import StockOutList from "./StockOutList";

import { useStockOut } from "../hooks/useStockOut";

import type {
  StockOutProps,
} from "../types/stock-out.types";

interface StockOutPageProps
  extends StockOutProps {
  create?: boolean;
  createUrl?: string;
}

export default function StockOutPage({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint =
    "/api/inventory/stock-out",
  onSuccess,
  create = false,
  createUrl,
}: StockOutPageProps) {
  const router = useRouter();

  const contextUuid =
    mode === "TENANT"
      ? tenantId || ""
      : unitUuid || "";

  const defaultCreateUrl =
    `/dashboard/${contextUuid}/persediaan/inventory/stock-out/create`;

  const resolvedCreateUrl =
    createUrl || defaultCreateUrl;

  const {
    data,
    meta,
    warehouses,

    range,
    setRange,

    warehouseId,
    setWarehouseId,

    search,
    setSearch,

    reason,
    setReason,

    page,
    setPage,

    loading,
    refreshing,
    submitting,
    loadingWarehouses,
    error,

    refresh,
    submit,
    resetFilters,
  } = useStockOut({
    mode,
    tenantId,
    unitUuid,
    apiEndpoint,
    onSuccess,
  });

  // ================================================================
  // CREATE
  // ================================================================

  if (create) {
    if (
      loadingWarehouses &&
      warehouses.length === 0
    ) {
      return (
        <div className="flex min-h-[240px] items-center justify-center">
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
              Memuat gudang...
            </p>
          </div>
        </div>
      );
    }

    if (
      error &&
      warehouses.length === 0
    ) {
      return (
        <div
          className="
            rounded-2xl
            border
            border-red-200
            bg-red-50
            px-4
            py-4
            text-sm
            text-red-700
          "
        >
          {error}
        </div>
      );
    }

    return (
      <StockOutCreate
        mode={mode}
        tenantId={tenantId}
        unitUuid={unitUuid}
        warehouses={warehouses}
        loadingWarehouses={
          loadingWarehouses
        }
        onSubmit={submit}
        submitting={submitting}
        backUrl={resolvedCreateUrl.replace(
          /\/create\/?$/,
          ""
        )}
      />
    );
  }

  // ================================================================
  // LIST LOADING
  // ================================================================

  if (
    loading &&
    data.length === 0
  ) {
    return (
      <div className="flex min-h-[280px] items-center justify-center">
        <div className="text-center">
          <div
            className="
              mx-auto
              h-8
              w-8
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
            Memuat Stock Out...
          </p>
        </div>
      </div>
    );
  }

  // ================================================================
  // LIST ERROR
  // ================================================================

  if (
    error &&
    data.length === 0
  ) {
    return (
      <div
        className="
          rounded-2xl
          border
          border-red-200
          bg-red-50
          px-4
          py-4
          text-sm
          text-red-700
        "
      >
        {error}
      </div>
    );
  }

  // ================================================================
  // LIST
  // ================================================================

  return (
    <StockOutList
      contextUuid={contextUuid}
      mode={mode}
      tenantId={tenantId}
      unitUuid={unitUuid}
      data={data}
      warehouses={warehouses}
      total={meta.total}
      page={page}
      limit={meta.limit}
      totalPages={
        meta.total_pages
      }
      range={range}
      onRangeChange={setRange}
      warehouseId={
        warehouseId
      }
      onWarehouseChange={
        setWarehouseId
      }
      search={search}
      onSearchChange={
        setSearch
      }
      reason={reason}
      onReasonChange={
        setReason
      }
      onReset={resetFilters}
      onPageChange={setPage}
      onCreate={() =>
        router.push(
          resolvedCreateUrl
        )
      }
      onRefresh={refresh}
      loading={
        loading || refreshing
      }
      loadingWarehouses={
        loadingWarehouses
      }
    />
  );
}
