//==================================================================================
//apps\web\shared\base-features\rfq-center\negosiasi\hooks\useRFQNegotiationsList.ts
//==================================================================================

"use client";

import { useCallback, useEffect, useState } from "react";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { RFQNegotiationListItem } from "../types/rfq-negotiation.types";
import { getRFQNegotiations } from "../services/rfq-negotiation.service";

const getError = (error: any) => {
  const message = error?.response?.data?.message ?? error?.message;
  return Array.isArray(message) ? message.join(" ") : message ?? "Daftar negosiasi gagal dimuat.";
};

export function useRFQNegotiationsList(mode: RFQMode) {
  const [items, setItems] = useState<RFQNegotiationListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (cancelled?: () => boolean) => {
    setLoading(true);
    try {
      const result = await getRFQNegotiations(mode);
      if (!cancelled?.()) {
        setItems(Array.isArray(result.items) ? result.items : []);
        setError("");
      }
    } catch (cause: any) {
      if (!cancelled?.()) setError(getError(cause));
    } finally {
      if (!cancelled?.()) setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    let cancelled = false;
    void load(() => cancelled);
    return () => { cancelled = true; };
  }, [load]);

  return { items, loading, error, reload: () => load() };
}
