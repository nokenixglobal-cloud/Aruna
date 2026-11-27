//===================================================================
// apps\web\shared\unit-features\inventory\stock-out\hooks\useStockOut.ts
//===================================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createStockOut,
  fetchStockOutList,
  fetchStockOutWarehouses,
} from "../services/stock-out.service";

import type {
  CreateStockOutPayload,
  StockOutFilters,
  StockOutListResponse,
  StockOutMode,
  StockOutRange,
  StockOutWarehouse,
} from "../types/stock-out.types";

interface UseStockOutParams {
  mode: StockOutMode;
  tenantId?: string;
  unitUuid?: string;
  apiEndpoint: string;
  onSuccess?: () => void;
}

const EMPTY_RESPONSE: StockOutListResponse = {
  success: true,
  data: [],
  meta: {
    page: 1,
    limit: 20,
    total: 0,
    total_pages: 0,
  },
};

export function useStockOut({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint,
  onSuccess,
}: UseStockOutParams) {
  const [response, setResponse] =
    useState<StockOutListResponse>(
      EMPTY_RESPONSE
    );

  const [warehouses, setWarehouses] =
    useState<StockOutWarehouse[]>(
      []
    );

  const [range, setRange] =
    useState<StockOutRange>("30d");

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

  const [
    loadingWarehouses,
    setLoadingWarehouses,
  ] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  //=================================================================
  // SCOPE
  //=================================================================

  const canLoad =
    (mode === "TENANT" &&
      Boolean(tenantId)) ||
    (mode === "UNIT" &&
      Boolean(unitUuid));

  //=================================================================
  // DATE RANGE
  //=================================================================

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
      now.getDate() -
        (days - 1)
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

  //=================================================================
  // FILTERS
  //=================================================================

  const filters =
    useMemo<StockOutFilters>(
      () => ({
        page,
        limit,
        range,
        warehouseId,
        search,
        reason,
        dateFrom:
          dateRange.from,
        dateTo:
          dateRange.to,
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

  //=================================================================
  // LOAD LIST
  //=================================================================

  const load = useCallback(
    async (
      isRefresh = false
    ) => {
      if (!canLoad) {
        return;
      }

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const result =
          await fetchStockOutList(
            apiEndpoint,
            mode,
            tenantId,
            unitUuid,
            filters
          );

        setResponse(result);
      } catch (err) {
        console.error(
          "Failed to load Stock Out:",
          err
        );

        setError(
          err instanceof Error
            ? err.message
            : "Data Stock Out tidak dapat dimuat."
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

  //=================================================================
  // LOAD WAREHOUSES
  //=================================================================

  const loadWarehouses =
    useCallback(async () => {
      if (!canLoad) {
        return;
      }

      try {
        setLoadingWarehouses(
          true
        );

        const result =
          await fetchStockOutWarehouses(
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
        setLoadingWarehouses(
          false
        );
      }
    }, [
      canLoad,
      mode,
      tenantId,
      unitUuid,
    ]);

  //=================================================================
  // EFFECTS
  //=================================================================

  useEffect(() => {
    loadWarehouses();
  }, [loadWarehouses]);

  useEffect(() => {
    load();
  }, [load]);

  //=================================================================
  // REFRESH
  //=================================================================

  const refresh = useCallback(
    () => load(true),
    [load]
  );

  //=================================================================
  // RESET FILTERS
  //=================================================================

  const resetFilters =
    useCallback(() => {
      setSearch("");
      setReason("");
      setWarehouseId("");
      setRange("30d");
      setPage(1);
    }, []);

  //=================================================================
  // SUBMIT
  //=================================================================

  const submit = useCallback(
    async (
      payload: Omit<
        CreateStockOutPayload,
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
          await createStockOut(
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
          "Failed to create Stock Out:",
          err
        );

        const message =
          err instanceof Error
            ? err.message
            : "Stock Out gagal disimpan.";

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

  //=================================================================
  // RETURN
  //=================================================================

  return {
    data: response.data,
    meta: response.meta,

    warehouses,

    range,

    setRange: (
      value: StockOutRange
    ) => {
      setRange(value);
      setPage(1);
    },

    warehouseId,

    setWarehouseId: (
      value: string
    ) => {
      setWarehouseId(value);
      setPage(1);
    },

    search,

    setSearch: (
      value: string
    ) => {
      setSearch(value);
      setPage(1);
    },

    reason,

    setReason: (
      value: string
    ) => {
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