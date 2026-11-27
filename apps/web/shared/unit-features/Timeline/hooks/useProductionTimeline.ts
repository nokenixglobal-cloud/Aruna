//======================================================================
// apps\web\shared\unit-features\Timeline\hooks\useProductionTimeline.ts
//======================================================================

"use client";

import { useCallback, useEffect, useState } from "react";

import {
  fetchProductionOrders,
  updateProductionOrderStatus,
} from "../services/production-timeline.service";
import type {
  ProductionStatus,
  ProductionTimelineRow,
  ProductionTimelineScope,
} from "../types/production-timeline.types";

const timestampField: Partial<
  Record<ProductionStatus, keyof ProductionTimelineRow>
> = {
  process: "production_started_at",
  qc: "qc_checked_at",
  packing: "packed_at",
  done: "production_finished_at",
};

export function useProductionTimeline(scope: ProductionTimelineScope) {
  const [rows, setRows] = useState<ProductionTimelineRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const mode = scope.mode;
  const tenantId = scope.mode === "TENANT" ? scope.tenantId : undefined;
  const unitUuid = scope.mode === "UNIT" ? scope.unitUuid : undefined;

  const load = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError("");

      try {
        const currentScope: ProductionTimelineScope =
          mode === "TENANT"
            ? { mode, tenantId: tenantId! }
            : { mode, unitUuid: unitUuid! };
        const result = await fetchProductionOrders(currentScope, signal);
        setRows(result);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }
        setRows([]);
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Data produksi belum dapat dimuat. Silakan coba lagi.",
        );
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [mode, tenantId, unitUuid],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const updateStatus = useCallback(
    async (row: ProductionTimelineRow, status: ProductionStatus) => {
      if (updating) return false;

      const previousRows = rows;
      const now = new Date().toISOString();
      const timeField = timestampField[status];

      setUpdating(true);
      setError("");
      setRows((current) =>
        current.map((item) =>
          item.order_item_id === row.order_item_id
            ? {
                ...item,
                production_status: status,
                ...(timeField ? { [timeField]: now } : {}),
              }
            : item,
        ),
      );

      try {
        const currentScope: ProductionTimelineScope =
          mode === "TENANT"
            ? { mode, tenantId: tenantId! }
            : { mode, unitUuid: unitUuid! };
				await updateProductionOrderStatus(
					row.order_item_id,
					status,
					currentScope,
				);
        return true;
      } catch (updateError) {
        setRows(previousRows);
        setError(
          updateError instanceof Error
            ? updateError.message
            : "Status produksi gagal diperbarui.",
        );
        return false;
      } finally {
        setUpdating(false);
      }
    },
    [mode, tenantId, unitUuid, rows, updating],
  );

  return { rows, loading, updating, error, setError, updateStatus, reload: load };
}
