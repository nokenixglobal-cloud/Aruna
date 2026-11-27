//=================================================================================
// apps/web/shared/unit-features/inventory/stock-opname/hooks/useStockOpname.ts
//=================================================================================

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createStockOpname,
  deleteStockOpname,
  fetchStockOpnameList,
  fetchStockOpnameWarehouses,
  finalizeStockOpname,
} from "../services/stock-opname.service";

import type {
  CreateStockOpnamePayload,
  StockOpname,
  StockOpnameFilters,
  StockOpnameListResponse,
  StockOpnameMode,
  StockOpnamePagination,
  StockOpnameProps,
  StockOpnameStatus,
  StockOpnameWarehouse,
} from "../types/stock-opname.types";

export function useStockOpname({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint,
  create = false,
}: StockOpnameProps) {
  const [response, setResponse] =
    useState<StockOpnameListResponse>({
      success: true,
      data: [],
      meta: {
        page: 1,
        limit: 20,
        total: 0,
        total_pages: 1,
      },
    });

  const [warehouses, setWarehouses] =
    useState<StockOpnameWarehouse[]>([]);

  const [range, setRange] =
    useState<StockOpnameFilters["range"]>(
      "30d",
    );

  const [warehouseId, setWarehouseId] =
    useState("");

  const [status, setStatus] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [page, setPage] =
    useState(1);

  const [limit, setLimit] =
    useState(20);

  const [loading, setLoading] =
    useState(false);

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

  const canLoad =
    mode === "TENANT"
      ? !!tenantId
      : !!unitUuid;

  const dateRange = useMemo(() => {
    const today =
      new Date();

    const days =
      range === "7d"
        ? 7
        : range === "90d"
          ? 90
          : 30;

    const from =
      new Date(today);

    from.setDate(
      from.getDate() -
        (days - 1),
    );

    const formatDate = (
      date: Date,
    ) =>
      date
        .toISOString()
        .slice(0, 10);

    return {
      dateFrom:
        formatDate(from),
      dateTo:
        formatDate(today),
    };
  }, [range]);

  const load = useCallback(
    async (
      options?: {
        silent?: boolean;
      },
    ) => {
      if (!canLoad) {
        return;
      }

      const silent =
        options?.silent ?? false;

      try {
        setError(null);

        if (silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const result =
          await fetchStockOpnameList({
            mode,
            tenantId,
            unitUuid,
            page,
            limit,
            warehouseId,
            status,
            search,
            dateFrom:
              dateRange.dateFrom,
            dateTo:
              dateRange.dateTo,
            apiEndpoint,
          });

        setResponse(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Gagal memuat stock opname",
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
      status,
      search,
      dateRange.dateFrom,
      dateRange.dateTo,
      apiEndpoint,
    ],
  );

  const loadWarehouses =
    useCallback(
      async () => {
        if (!canLoad) {
          return;
        }

        try {
          setLoadingWarehouses(
            true,
          );

          const result =
            await fetchStockOpnameWarehouses(
              {
                mode,
                tenantId,
                unitUuid,
              },
            );

          setWarehouses(result);
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat warehouse",
          );
        } finally {
          setLoadingWarehouses(
            false,
          );
        }
      },
      [
        canLoad,
        mode,
        tenantId,
        unitUuid,
      ],
    );

  const refresh =
    useCallback(async () => {
      await load({
        silent: true,
      });
    }, [load]);

  const resetFilters =
    useCallback(() => {
      setRange("30d");
      setWarehouseId("");
      setStatus("");
      setSearch("");
      setPage(1);
      setLimit(20);
    }, []);

  const submit =
    useCallback(
      async (
        payload: CreateStockOpnamePayload,
      ) => {
        if (!canLoad) {
          throw new Error(
            "Scope stock opname belum tersedia",
          );
        }

        try {
          setSubmitting(true);
          setError(null);

          const result =
            await createStockOpname(
              payload,
              {
                mode,
                tenantId,
                unitUuid,
                apiEndpoint,
              },
            );

          await load({
            silent: true,
          });

          return result;
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : "Gagal membuat stock opname";

          setError(message);
          throw err;
        } finally {
          setSubmitting(false);
        }
      },
      [
        canLoad,
        mode,
        tenantId,
        unitUuid,
        apiEndpoint,
        load,
      ],
    );

  const finalize =
    useCallback(
      async (
        id: string,
      ) => {
        if (!canLoad) {
          throw new Error(
            "Scope stock opname belum tersedia",
          );
        }

        try {
          setSubmitting(true);
          setError(null);

          const result =
            await finalizeStockOpname(
              id,
              {
                mode,
                tenantId,
                unitUuid,
                apiEndpoint,
              },
            );

          await load({
            silent: true,
          });

          return result;
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : "Gagal finalisasi stock opname";

          setError(message);
          throw err;
        } finally {
          setSubmitting(false);
        }
      },
      [
        canLoad,
        mode,
        tenantId,
        unitUuid,
        apiEndpoint,
        load,
      ],
    );

  const remove =
    useCallback(
      async (
        id: string,
      ) => {
        if (!canLoad) {
          throw new Error(
            "Scope stock opname belum tersedia",
          );
        }

        try {
          setSubmitting(true);
          setError(null);

          const result =
            await deleteStockOpname(
              id,
              {
                mode,
                tenantId,
                unitUuid,
                apiEndpoint,
              },
            );

          await load({
            silent: true,
          });

          return result;
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : "Gagal menghapus stock opname";

          setError(message);
          throw err;
        } finally {
          setSubmitting(false);
        }
      },
      [
        canLoad,
        mode,
        tenantId,
        unitUuid,
        apiEndpoint,
        load,
      ],
    );
	useEffect(() => {
		if (!canLoad || create) {
			return;
		}

		void load();
	}, [canLoad, create, load]);

  useEffect(() => {
    if (!canLoad) {
      return;
    }

    void loadWarehouses();
  }, [
    canLoad,
    loadWarehouses,
  ]);

  return {
    data: response.data,
    meta: response.meta,

    warehouses,

    filters: {
      range,
      warehouseId,
      status,
      search,
      dateFrom:
        dateRange.dateFrom,
      dateTo:
        dateRange.dateTo,
      page,
      limit,
    },

    range,
    setRange,

    warehouseId,
    setWarehouseId: (
      value: string,
    ) => {
      setWarehouseId(value);
      setPage(1);
    },

    status,
    setStatus: (
      value: string,
    ) => {
      setStatus(value);
      setPage(1);
    },

    search,
    setSearch: (
      value: string,
    ) => {
      setSearch(value);
      setPage(1);
    },

    page,
    setPage,

    limit,
    setLimit: (
      value: number,
    ) => {
      setLimit(value);
      setPage(1);
    },

    loading,
    refreshing,
    submitting,
    loadingWarehouses,

    error,

    load,
    refresh,
    loadWarehouses,
    resetFilters,

    submit,
    finalize,
    remove,
  };
}