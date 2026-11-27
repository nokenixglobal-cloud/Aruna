//===================================================================================
//apps\web\shared\base-features\rfq-center\penawaran-masuk\hooks\useIncomingOffers.ts
//===================================================================================

"use client";

import { useCallback, useEffect, useState } from "react";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { IncomingOffer, IncomingOffersResponse } from "../types/incoming-offers.types";
import { getIncomingRFQOffers } from "../services/incoming-offers.service";

export function useIncomingOffers(mode: RFQMode, rfqId: string) {
  const [data, setData] = useState<IncomingOffersResponse | null>(null);
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async (isCancelled?: () => boolean) => {
    setLoading(true);
    try {
      const result = await getIncomingRFQOffers(mode, rfqId);
      if (isCancelled?.()) return;
      setData(result);
      setSelectedOfferId((current) => current && result.offers.some((offer) => offer.id === current)
        ? current
        : result.offers[0]?.id ?? null);
      setError("");
    } catch (cause: any) {
      if (isCancelled?.()) return;
      setError(cause?.response?.data?.message ?? "Penawaran masuk gagal dimuat.");
    } finally {
      if (!isCancelled?.()) setLoading(false);
    }
  }, [mode, rfqId]);

  useEffect(() => {
    let cancelled = false;
    void reload(() => cancelled);
    return () => { cancelled = true; };
  }, [reload]);

  const selectedOffer: IncomingOffer | null = data?.offers.find((offer) => offer.id === selectedOfferId) ?? null;
  return { data, offers: data?.offers ?? [], selectedOffer, selectedOfferId, selectOffer: setSelectedOfferId, loading, error, reload };
}
