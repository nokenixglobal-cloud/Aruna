//==============================================================================
//
//==============================================================================
"use client";

import { useCallback, useEffect, useState } from "react";
import type { BusinessSecurityOverview, BusinessSecurityScope } from "../types/security.types";
import { getBusinessSecurityOverview, revokeBusinessSession } from "../services/security.service";

export function useBusinessSecurity(scope: BusinessSecurityScope, contextId: string | undefined, sessionsPage: number, loginPage: number) {
  const [overview, setOverview] = useState<BusinessSecurityOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revokingId, setRevokingId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setOverview(await getBusinessSecurityOverview(scope, contextId, sessionsPage, loginPage));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Data keamanan gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [scope, contextId, sessionsPage, loginPage]);

  useEffect(() => { void load(); }, [load]);

  const revoke = async (sessionId: string) => {
    setRevokingId(sessionId);
    setError("");
    try {
      await revokeBusinessSession(scope, contextId, sessionId);
      await load();
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sesi gagal diakhiri.");
      return false;
    } finally {
      setRevokingId("");
    }
  };

  return { overview, loading, error, revokingId, revoke, reload: load };
}
