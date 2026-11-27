//=========================================================================
//apps\web\shared\base-features\rfq-center\kontrak\hooks\useRFQContracts.ts
//=========================================================================
"use client";

import { useCallback, useEffect, useState } from "react";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { RFQAcceptedAgreement } from "../types/rfq-contract.types";
import { getAcceptedRFQAgreements } from "../services/rfq-contract.service";

const errorText = (error: any) => {
  const message = error?.response?.data?.message ?? error?.message;
  return Array.isArray(message) ? message.join(" ") : message ?? "Kesepakatan RFQ gagal dimuat.";
};

export function useRFQContracts(mode: RFQMode) {
  const [agreements, setAgreements] = useState<RFQAcceptedAgreement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (isCancelled?: () => boolean) => {
    setLoading(true);
    try {
      const result = await getAcceptedRFQAgreements(mode);
      if (!isCancelled?.()) { setAgreements(result); setError(""); }
    } catch (cause: any) {
      if (!isCancelled?.()) setError(errorText(cause));
    } finally {
      if (!isCancelled?.()) setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    let cancelled = false;
    void load(() => cancelled);
    return () => { cancelled = true; };
  }, [load]);

  return { agreements, loading, error, reload: () => load() };
}
