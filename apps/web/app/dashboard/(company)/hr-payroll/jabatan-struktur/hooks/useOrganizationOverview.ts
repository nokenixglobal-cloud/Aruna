"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchOrganizationOverview } from "../services/organizationOverviewService";
import type { OrganizationOverviewData } from "../types";

export function useOrganizationOverview() {
  const [data, setData] = useState<OrganizationOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchOrganizationOverview()
      .then((result) => { if (active) setData(result); })
      .catch((loadError) => { if (active) setError(loadError instanceof Error ? loadError.message : "Ringkasan organisasi gagal dimuat."); })
      .finally(() => { if (active) { setLoading(false); setRefreshing(false); } });
    return () => { active = false; };
  }, [reloadKey]);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setReloadKey((key) => key + 1);
  }, []);

  return { data, loading, refreshing, error, refresh };
}
