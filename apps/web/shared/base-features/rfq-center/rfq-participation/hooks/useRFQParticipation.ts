//=======================================================================================
//apps\web\shared\base-features\rfq-center\rfq-participation\hooks\useRFQParticipation.ts
//=======================================================================================

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { RFQParticipationFilter, RFQParticipationRecord } from "../types/rfq-participation.types";
import { listMyRFQParticipations } from "../services/rfq-participation.service";
import { filterRFQParticipations, mapRFQParticipation } from "../utils/rfq-participation.utils";

function getErrorMessage(error: any) {
  const message = error?.response?.data?.message;
  return Array.isArray(message) ? message.join(" ") : message ?? "Daftar RFQ yang diikuti gagal dimuat.";
}

export function useRFQParticipation(mode: RFQMode) {
  const [records, setRecords] = useState<RFQParticipationRecord[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<RFQParticipationFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (isCancelled: () => boolean) => {
    setLoading(true);
    setError("");
    try {
      const rows = await listMyRFQParticipations(mode);
      if (!isCancelled()) setRecords(rows.map(mapRFQParticipation));
    } catch (reason: any) {
      if (!isCancelled()) setError(getErrorMessage(reason));
    } finally {
      if (!isCancelled()) setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    let cancelled = false;
    void load(() => cancelled);
    return () => { cancelled = true; };
  }, [load]);

  const visibleRecords = useMemo(() => filterRFQParticipations(records, query, filter), [records, query, filter]);
  const summary = useMemo(() => ({
    total: records.length,
    notSubmitted: records.filter((record) => record.offerStatus === "NOT_SUBMITTED").length,
    waiting: records.filter((record) => record.offerStatus === "SUBMITTED").length,
    accepted: records.filter((record) => record.offerStatus === "ACCEPTED").length,
    rejected: records.filter((record) => record.offerStatus === "REJECTED").length,
  }), [records]);

  return { records, visibleRecords, query, setQuery, filter, setFilter, loading, error, summary };
}
