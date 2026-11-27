//=====================================================================
// apps\web\shared\unit-features\proses-produksi\hooks\useProduction.ts
//=====================================================================

"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getProductionOrderDetail,
  getProductionOrders,
} from "../services/production.service";
import type {
  ProductionMode,
  ProductionRow,
} from "../types/production.types";

type ProductionScope = {
  mode: ProductionMode;
  entityId: string;
  fetchUrl: string;
};

export function useProductionOrders({
  mode,
  entityId,
  fetchUrl,
}: ProductionScope) {
  const [rows, setRows] = useState<ProductionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async (signal?: AbortSignal) => {
    if (!entityId || !fetchUrl) {
      setRows([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await getProductionOrders(fetchUrl, mode, entityId, signal);
      if (!signal?.aborted) setRows(result);
    } catch (loadError) {
      if (loadError instanceof Error && loadError.name === "AbortError") return;
      if (!signal?.aborted) {
        setRows([]);
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Data produksi belum dapat dimuat.",
        );
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [fetchUrl, mode, entityId]);

  useEffect(() => {
    const controller = new AbortController();
    void reload(controller.signal);
    return () => controller.abort();
  }, [reload]);

  return { rows, loading, error, setError, reload };
}

type ProductionDetailScope = ProductionScope & { itemId: string };

export function useProductionOrderDetail({
  mode,
  entityId,
  fetchUrl,
  itemId,
}: ProductionDetailScope) {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async (signal?: AbortSignal) => {
    if (!entityId || !fetchUrl || !itemId) {
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await getProductionOrderDetail(
        fetchUrl,
        mode,
        entityId,
        itemId,
        signal,
      );
      if (!signal?.aborted) setData(result);
    } catch (loadError) {
      if (loadError instanceof Error && loadError.name === "AbortError") return;
      if (!signal?.aborted) {
        setData(null);
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Detail produksi belum dapat dimuat.",
        );
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [fetchUrl, mode, entityId, itemId]);

  useEffect(() => {
    const controller = new AbortController();
    void reload(controller.signal);
    return () => controller.abort();
  }, [reload]);

  return { data, setData, loading, error, setError, reload };
}
