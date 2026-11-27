"use client";

import { useCallback, useEffect, useState } from "react";
import type { AdminSecurityOverview } from "../types/admin-security.types";
import { getAdminSecurityOverview, revokeAdminSession } from "../services/admin-security.service";

export function useAdminSecurity(sessionsPage: number, loginPage: number) {
  const [overview, setOverview] = useState<AdminSecurityOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setOverview(await getAdminSecurityOverview(sessionsPage, loginPage));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Data keamanan Admin gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [loginPage, sessionsPage]);

  useEffect(() => { void load(); }, [load]);

  const revoke = useCallback(async (sessionId: string) => {
    setRevokingId(sessionId);
    setError("");
    try {
      await revokeAdminSession(sessionId);
      await load();
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sesi gagal diakhiri.");
      return false;
    } finally {
      setRevokingId(null);
    }
  }, [load]);

  return { overview, loading, error, revokingId, reload: load, revoke };
}
