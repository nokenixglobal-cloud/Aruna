//=======================================================
//apps\web\app\admin\dashboard\hooks\useAdminDashboard.ts
//=======================================================
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getAdminDashboardOverview } from "../services/admin-dashboard.service";
import type { AdminDashboardOverview, DashboardFilters } from "../types/admin-dashboard.types";

export function useAdminDashboard() {
  const [data, setData] = useState<AdminDashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState<DashboardFilters>({ provinsiId: "", kabupatenId: "" });
  const requestSequence = useRef(0);

  const reload = useCallback(async () => {
    const requestId = ++requestSequence.current;
    setLoading(true);
    setError("");
    try {
      const result = await getAdminDashboardOverview(filters);
      if (requestId === requestSequence.current) setData(result);
    } catch (cause) {
      if (requestId === requestSequence.current) {
        setError(cause instanceof Error ? cause.message : "Dashboard gagal dimuat.");
      }
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }, [filters]);

  useEffect(() => { void reload(); }, [reload]);
  return { data, loading, error, reload, filters, setFilters };
}
