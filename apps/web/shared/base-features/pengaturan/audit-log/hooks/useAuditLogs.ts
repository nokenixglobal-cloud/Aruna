//==============================================================================
//apps\web\shared\base-features\pengaturan\audit-log\hooks\useAuditLogs.ts
//==============================================================================
"use client";

import { useCallback, useEffect, useState } from "react";
import { getAuditLogs } from "../services/audit-log.service";
import type { AuditLogFilters, AuditLogMode, AuditLogResult } from "../types/audit-log.types";

export function useAuditLogs(mode: AuditLogMode, contextId?: string) {
  const [filters, setFilters] = useState<AuditLogFilters>({ page: 1, limit: 25 });
  const [result, setResult] = useState<AuditLogResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try { setResult(await getAuditLogs(mode, filters, contextId)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Audit log gagal dimuat."); }
    finally { setLoading(false); }
  }, [mode, filters, contextId]);
  useEffect(() => { void load(); }, [load]);
  const setFilter = useCallback(<K extends keyof AuditLogFilters>(key: K, value: AuditLogFilters[K]) => {
    setFilters((current) => ({ ...current, [key]: value, page: key === "page" ? Number(value) : 1 }));
  }, []);
  return { filters, setFilter, result, loading, error, reload: load };
}
