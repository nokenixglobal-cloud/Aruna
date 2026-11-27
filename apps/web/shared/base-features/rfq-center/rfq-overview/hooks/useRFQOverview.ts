//=============================================================================
//apps\web\shared\base-features\rfq-center\rfq-overview\hooks\useRFQOverview.ts
//=============================================================================
"use client";

import { useCallback, useEffect, useState } from "react";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { RFQOverviewData } from "../types/rfq-overview.types";
import { loadRFQOverview } from "../services/rfq-overview.service";

const emptyData: RFQOverviewData = { rfqs: [], negotiations: [], executions: [], warnings: [] };

export function useRFQOverview(mode: RFQMode) {
  const [data, setData] = useState<RFQOverviewData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const refresh = useCallback(() => setReloadKey((value) => value + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    loadRFQOverview(mode)
      .then((result) => { if (!cancelled) setData(result); })
      .catch((reason: any) => {
        if (!cancelled) setError(reason?.response?.data?.message ?? "Ringkasan RFQ gagal dimuat.");
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [mode, reloadKey]);

  return { data, loading, error, refresh };
}
