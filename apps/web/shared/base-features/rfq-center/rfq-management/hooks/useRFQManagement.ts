//=================================================================================
//apps\web\shared\base-features\rfq-center\rfq-management\hooks\useRFQManagement.ts
//=================================================================================

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { ManagedRFQ, RFQManagementFilter } from "../types/rfq-management.types";
import { getManagedRFQs, publishManagedRFQ } from "../services/rfq-management.service";
import { filterManagedRFQs, mapManagedRFQ } from "../utils/rfq-management.utils";

export function useRFQManagement(mode: RFQMode) {
  const [rfqs, setRfqs] = useState<ManagedRFQ[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<RFQManagementFilter>("all");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [publishingId, setPublishingId] = useState<string | null>(null);

  const load = useCallback(async (cancelled?: () => boolean) => {
    setLoading(true);
    try {
      const rows = await getManagedRFQs(mode);
      if (cancelled?.()) return;
      setRfqs(rows.map(mapManagedRFQ));
      setLoadError("");
    } catch (error: any) {
      if (cancelled?.()) return;
      setLoadError(error?.response?.data?.message ?? "Daftar RFQ gagal dimuat.");
    } finally {
      if (!cancelled?.()) setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    let cancelled = false;
    void load(() => cancelled);
    return () => { cancelled = true; };
  }, [load]);

  const publish = useCallback(async (rfqId: string) => {
    setPublishingId(rfqId);
    setActionError("");
    try {
      await publishManagedRFQ(mode, rfqId);
      setRfqs((current) => current.map((rfq) => rfq.id === rfqId
        ? { ...rfq, status: "published", statusLabel: "Dipublikasikan", statusColor: "blue" }
        : rfq));
      return true;
    } catch (error: any) {
      setActionError(error?.response?.data?.message ?? "RFQ gagal dipublikasikan.");
      return false;
    } finally {
      setPublishingId(null);
    }
  }, [mode]);

  const visibleRFQs = useMemo(() => filterManagedRFQs(rfqs, query, filter), [rfqs, query, filter]);
  const summary = useMemo(() => ({
    total: rfqs.length,
    draft: rfqs.filter((rfq) => rfq.status === "draft").length,
    published: rfqs.filter((rfq) => rfq.status === "published").length,
    offers: rfqs.reduce((total, rfq) => total + rfq.offers, 0),
  }), [rfqs]);

  return { rfqs, visibleRFQs, query, setQuery, filter, setFilter, loading, loadError, actionError, publishingId, publish, summary };
}
