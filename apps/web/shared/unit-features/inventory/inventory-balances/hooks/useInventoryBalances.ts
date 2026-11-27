//===================================================================
// apps\web\shared\unit-features\inventory\inventory-balances\hooks\useInventoryBalances.ts
//===================================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  fetchInventoryBalances,
  fetchInventoryWarehouses,
} from "../services/inventory.service";

import type {
  InventoryBalancesData,
  InventoryBalancesFilters,
  InventoryMode,
  InventoryRange,
  InventoryWarehouse,
} from "../types/inventory.types";

interface UseInventoryBalancesParams {
  mode: InventoryMode;
  tenantId?: string;
  unitUuid?: string;
  apiEndpoint: string;
  onSuccess?: () => void;
}

const EMPTY_DATA: InventoryBalancesData = {
  summary: {
    totalProduct: 0,
    totalVariant: 0,
    lowStock: 0,
    stockIn: 0,
    stockOut: 0,
    inventoryValue: 0,
  },

  warehouses: [],
  criticalItems: [],
  activities: [],
  movement: [],
  topProducts: [],

  intelligence: {
    fastMoving: [],
    slowMoving: [],
  },
};

export function useInventoryBalances({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint,
  onSuccess,
}: UseInventoryBalancesParams) {
  const [data, setData] =
    useState<InventoryBalancesData>(
      EMPTY_DATA
    );

  const [warehouses, setWarehouses] =
    useState<InventoryWarehouse[]>([]);

  const [range, setRange] =
    useState<InventoryRange>("30d");

  const [warehouseId, setWarehouseId] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const canLoad =
    (mode === "TENANT" && Boolean(tenantId)) ||
    (mode === "UNIT" && Boolean(unitUuid));

  //===================================================================
  // LOAD BALANCES
  //===================================================================

  const loadBalances = useCallback(
    async (isRefresh = false) => {
      if (!canLoad) return;

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const filters: InventoryBalancesFilters = {
          range,
          warehouseId,
        };

        const result =
          await fetchInventoryBalances(
            apiEndpoint,
            mode,
            tenantId,
            unitUuid,
            filters
          );

        setData(result);

        if (result.warehouses.length > 0) {
          setWarehouses(
            result.warehouses
          );
        }

        onSuccess?.();
      } catch (err) {
        console.error(
          "Failed to load inventory balances:",
          err
        );

        setError(
          err instanceof Error
            ? err.message
            : "Data inventory tidak dapat dimuat."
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
      range,
      warehouseId,
      onSuccess,
    ]
  );

  //===================================================================
  // LOAD WAREHOUSES
  //===================================================================

  const loadWarehouses = useCallback(
    async () => {
      if (!canLoad) return;

      try {
        const result =
          await fetchInventoryWarehouses(
            mode,
            tenantId,
            unitUuid
          );

        setWarehouses(result);
      } catch (err) {
        console.error(
          "Failed to load inventory warehouses:",
          err
        );
      }
    },
    [
      canLoad,
      mode,
      tenantId,
      unitUuid,
    ]
  );

  //===================================================================
  // INITIAL WAREHOUSES
  //===================================================================

  useEffect(() => {
    if (!canLoad) {
      setLoading(false);
      return;
    }

    loadWarehouses();
  }, [
    canLoad,
    loadWarehouses,
  ]);

  //===================================================================
  // LOAD BALANCES
  //===================================================================

  useEffect(() => {
    if (!canLoad) return;

    loadBalances();
  }, [
    canLoad,
    loadBalances,
  ]);

  //===================================================================
  // REFRESH
  //===================================================================

  const refresh = useCallback(() => {
    return loadBalances(true);
  }, [loadBalances]);

  //===================================================================
  // RESET FILTERS
  //===================================================================

  const resetFilters = useCallback(() => {
    setRange("30d");
    setWarehouseId("");
  }, []);

  //===================================================================
  // RETURN
  //===================================================================

  return {
    data,

    summary: data.summary,
    criticalItems: data.criticalItems,
    activities: data.activities,
    movement: data.movement,
    topProducts: data.topProducts,
    intelligence: data.intelligence,

    warehouses,

    range,
    setRange,

    warehouseId,
    setWarehouseId,

    loading,
    refreshing,
    error,

    loadBalances,
    refresh,
    resetFilters,
  };
}

