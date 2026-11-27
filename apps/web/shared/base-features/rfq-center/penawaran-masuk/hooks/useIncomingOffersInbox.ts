"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { IncomingOffersInboxItem } from "../types/incoming-offers-inbox.types";
import { getIncomingOffersInbox } from "../services/incoming-offers-inbox.service";
import { filterIncomingOffersInbox, summarizeIncomingOffers } from "../utils/incoming-offers-inbox.utils";

export function useIncomingOffersInbox(mode: RFQMode) {
  const [items, setItems] = useState<IncomingOffersInboxItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (isCancelled?: () => boolean) => {
    setLoading(true);
    try {
      const result = await getIncomingOffersInbox(mode);
      if (isCancelled?.()) return;
      setItems(result);
      setError("");
    } catch (cause: any) {
      if (isCancelled?.()) return;
      setError(cause?.response?.data?.message ?? "Daftar penawaran masuk belum dapat dimuat.");
    } finally {
      if (!isCancelled?.()) setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    let cancelled = false;
    void load(() => cancelled);
    return () => { cancelled = true; };
  }, [load]);

  const visibleItems = useMemo(() => filterIncomingOffersInbox(items, query), [items, query]);
  const summary = useMemo(() => summarizeIncomingOffers(items), [items]);

  return { items, visibleItems, query, setQuery, loading, error, reload: load, summary };
}
