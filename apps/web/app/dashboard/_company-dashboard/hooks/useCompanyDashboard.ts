"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useDashboard } from "@/app/dashboard/_core";
import { useDashboardMode } from "@/app/dashboard/_core/DashboardModeContext";
import { loadDashboardSummary } from "@/workspace/services/workspace.service";

import type { CompanyDashboardSummary } from "../types/company-dashboard.types";
import { EMPTY_COMPANY_DASHBOARD_SUMMARY } from "../utils/company-dashboard.format";

export function useCompanyDashboard() {
  const { isAdminMode } = useDashboardMode();
  const { company, user, units, loading: contextLoading } = useDashboard();
  const companyUuid =
    company?.company_uuid || user?.company_uuid || user?.company_id || "";

  const [summary, setSummary] = useState<CompanyDashboardSummary>(
    EMPTY_COMPANY_DASHBOARD_SUMMARY,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (contextLoading || isAdminMode === null) return;

    if (isAdminMode || !companyUuid) {
      setLoading(false);
      setSummary(EMPTY_COMPANY_DASHBOARD_SUMMARY);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await loadDashboardSummary(companyUuid);
      if (data.context.scope !== "COMPANY") {
        throw new Error("Konteks dashboard ini bukan konteks company.");
      }
      setSummary(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ringkasan company gagal dimuat.",
      );
    } finally {
      setLoading(false);
    }
  }, [companyUuid, contextLoading, isAdminMode]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const statById = useMemo(
    () => new Map(summary.stats.map((item) => [item.id, item.value])),
    [summary.stats],
  );

  return {
    company,
    units: units ?? [],
    companyUuid,
    isAdminMode,
    contextLoading,
    summary,
    loading,
    error,
    refresh,
    statById,
  };
}
