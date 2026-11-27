//===================================================================
// apps\web\shared\unit-features\inventory\stock-in\hooks\useStockIn.ts
//===================================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createStockIn,
  fetchStockInList,
  fetchStockInWarehouses,
} from "../services/stock-in.service";

import type {
  CreateStockInPayload,
  StockInFilters,
  StockInFormItem,
  StockInListResponse,
  StockInMode,
  StockInRange,
  StockInWarehouse,
} from "../types/stock-in.types";

interface UseStockInParams {
  mode: StockInMode;
  tenantId?: string;
  unitUuid?: string;
  apiEndpoint: string;
  onSuccess?: () => void;
}

const EMPTY_RESPONSE: StockInListResponse = {
  success: true,
  data: [],
  meta: {
    page: 1,
    limit: 20,
    total: 0,
    total_pages: 0,
  },
};

export function useStockIn({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint,
  onSuccess,
}: UseStockInParams) {
  const [response, setResponse] =
    useState<StockInListResponse>(
      EMPTY_RESPONSE
    );

  const [warehouses, setWarehouses] =
    useState<StockInWarehouse[]>([]);

  const [range, setRange] =
    useState<StockInRange>("30d");

  const [warehouseId, setWarehouseId] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [reason, setReason] =
    useState("");

  const [page, setPage] =
    useState(1);

  const [limit] =
    useState(20);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [loadingWarehouses, setLoadingWarehouses] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const canLoad =
    (mode === "TENANT" &&
      Boolean(tenantId)) ||
    (mode === "UNIT" &&
      Boolean(unitUuid));

  const dateRange = useMemo(() => {
    const now = new Date();

    const days =
      range === "7d"
        ? 7
        : range === "90d"
        ? 90
        : 30;

    const from = new Date(now);

    from.setDate(
      now.getDate() - (days - 1)
    );

    return {
      from: from
        .toISOString()
        .slice(0, 10),

      to: now
        .toISOString()
        .slice(0, 10),
    };
  }, [range]);

  const filters = useMemo<StockInFilters>(
    () => ({
      page,
      limit,
      range,
      warehouseId,
      search,
      reason,
      dateFrom: dateRange.from,
      dateTo: dateRange.to,
    }),
    [
      page,
      limit,
      range,
      warehouseId,
      search,
      reason,
      dateRange,
    ]
  );

  const load = useCallback(
    async (isRefresh = false) => {
      if (!canLoad) return;

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const result =
          await fetchStockInList(
            apiEndpoint,
            mode,
            tenantId,
            unitUuid,
            filters
          );

        setResponse(result);
      } catch (err) {
        console.error(
          "Failed to load Stock In:",
          err
        );

        setError(
          err instanceof Error
            ? err.message
            : "Data Stock In tidak dapat dimuat."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      apiEndpoint,
      canLoad,
      mode,
      tenantId,
      unitUuid,
      filters,
    ]
  );

  const loadWarehouses =
    useCallback(async () => {
      if (!canLoad) return;

      try {
        setLoadingWarehouses(true);

        const result =
          await fetchStockInWarehouses(
            mode,
            tenantId,
            unitUuid
          );

        setWarehouses(result);
      } catch (err) {
        console.error(
          "Failed to load warehouses:",
          err
        );

        setWarehouses([]);
      } finally {
        setLoadingWarehouses(false);
      }
    }, [
      canLoad,
      mode,
      tenantId,
      unitUuid,
    ]);

  useEffect(() => {
    loadWarehouses();
  }, [loadWarehouses]);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(() => {
    return load(true);
  }, [load]);

  const resetFilters = useCallback(() => {
    setSearch("");
    setReason("");
    setWarehouseId("");
    setRange("30d");
    setPage(1);
  }, []);

  const submit = useCallback(
    async (
      payload: Omit<
        CreateStockInPayload,
        "tenant_id" | "unit_uuid"
      >
    ) => {
      if (!canLoad) {
        throw new Error(
          "Scope inventory tidak valid."
        );
      }

      try {
        setSubmitting(true);
        setError(null);

        const result =
          await createStockIn(
            apiEndpoint,
            mode,
            tenantId,
            unitUuid,
            payload
          );

        await load(true);

        onSuccess?.();

        return result;
      } catch (err) {
        console.error(
          "Failed to create Stock In:",
          err
        );

        const message =
          err instanceof Error
            ? err.message
            : "Stock In gagal disimpan.";

        setError(message);

        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [
      apiEndpoint,
      canLoad,
      mode,
      tenantId,
      unitUuid,
      load,
      onSuccess,
    ]
  );

  return {
    data: response.data,
    meta: response.meta,

    warehouses,

    range,
    setRange: (value: StockInRange) => {
      setRange(value);
      setPage(1);
    },

    warehouseId,
    setWarehouseId: (value: string) => {
      setWarehouseId(value);
      setPage(1);
    },

    search,
    setSearch: (value: string) => {
      setSearch(value);
      setPage(1);
    },

    reason,
    setReason: (value: string) => {
      setReason(value);
      setPage(1);
    },

    page,
    setPage,

    loading,
    refreshing,
    submitting,
    loadingWarehouses,
    error,

    filters,

    load,
    refresh,
    submit,
    resetFilters,
  };
}