//================================================================================
// apps/web/shared/unit-features/inventory/stock-history/hooks/useStockHistory.ts
//================================================================================

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  fetchStockHistory,
  fetchStockHistoryWarehouses,
} from "../services/stock-history.service";

import type {
  StockHistoryListResponse,
  StockHistoryProps,
  StockHistoryRange,
  StockHistorySource,
  StockHistoryWarehouse,
} from "../types/stock-history.types";

const initialResponse: StockHistoryListResponse = {
  success: true,
  data: [],
  summary: {
    total_movements: 0,
    stock_in_qty: 0,
    stock_out_qty: 0,
    stock_opname_qty: 0,
  },
  meta: {
    page: 1,
    limit: 10,
    total: 0,
    total_pages: 0,
  },
};

export function useStockHistory({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint,
}: StockHistoryProps) {
  const [response, setResponse] = useState<StockHistoryListResponse>(initialResponse);
  const [warehouses, setWarehouses] = useState<StockHistoryWarehouse[]>([]);
  const [range, setRangeState] = useState<StockHistoryRange>("30d");
  const [warehouseId, setWarehouseIdState] = useState("");
  const [source, setSourceState] = useState<StockHistorySource>("");
  const [search, setSearchState] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimitState] = useState(10);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingWarehouses, setLoadingWarehouses] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canLoad = mode === "TENANT" ? !!tenantId : !!unitUuid;
  const dateRange = useMemo(() => {
    const today = new Date();

    const days =
      range === "7d"
        ? 7
        : range === "90d"
          ? 90
          : 30;

    const from = new Date(today);
    from.setDate(
      from.getDate() - (days - 1),
    );

    const formatDate = (date: Date) =>
      date.toISOString().slice(0, 10);

    return {
      dateFrom: formatDate(from),
      dateTo: formatDate(today),
    };
  }, [range]);

  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        setDebouncedSearch(search);
        setPage(1);
      },
      350,
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [search]);

  const load = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!canLoad) {
        return;
      }

      try {
        setError(null);

        if (options?.silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const result = await fetchStockHistory({
          mode,
          tenantId,
          unitUuid,
          page,
          limit,
          warehouseId,
          source,
          search: debouncedSearch,
          dateFrom: dateRange.dateFrom,
          dateTo: dateRange.dateTo,
          apiEndpoint,
        });

        setResponse(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Gagal memuat stock history",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      canLoad,
      mode,
      tenantId,
      unitUuid,
      page,
      limit,
      warehouseId,
      source,
      debouncedSearch,
      dateRange.dateFrom,
      dateRange.dateTo,
      apiEndpoint,
    ],
  );

  const loadWarehouses = useCallback(
    async () => {
      if (!canLoad) {
        return;
      }

      try {
        setLoadingWarehouses(true);

        const result =
          await fetchStockHistoryWarehouses({
            mode,
            tenantId,
            unitUuid,
          });

        setWarehouses(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Gagal memuat warehouse",
        );
      } finally {
        setLoadingWarehouses(false);
      }
    },
    [
      canLoad,
      mode,
      tenantId,
      unitUuid,
    ],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void loadWarehouses();
  }, [loadWarehouses]);

  const refresh = useCallback(
    async () => {
      await load({ silent: true });
    },
    [load],
  );

  const resetFilters = useCallback(() => {
    setRangeState("30d");
    setWarehouseIdState("");
    setSourceState("");
    setSearchState("");
    setDebouncedSearch("");
    setPage(1);
  }, []);

  return {
    data: response.data,
    summary: response.summary,
    meta: response.meta,
    warehouses,

    range,
    setRange: (value: StockHistoryRange) => {
      setRangeState(value);
      setPage(1);
    },

    warehouseId,
    setWarehouseId: (value: string) => {
      setWarehouseIdState(value);
      setPage(1);
    },

    source,
    setSource: (value: StockHistorySource) => {
      setSourceState(value);
      setPage(1);
    },

    search,
    setSearch: setSearchState,

    page,
    setPage,

    limit,
    setLimit: (value: number) => {
      setLimitState(value);
      setPage(1);
    },

    loading,
    refreshing,
    loadingWarehouses,
    error,

    refresh,
    resetFilters,
  };
}
