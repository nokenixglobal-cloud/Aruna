"use client";

import { useEffect, useState } from "react";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { RFQOfferRFQ, RFQOfferRecord } from "../types/rfq-offer.types";
import { loadRFQOfferContext } from "../services/rfq-offer.service";

export function useRFQOfferReview(rfqId: string, mode: RFQMode) {
  const [rfq, setRFQ] = useState<RFQOfferRFQ | null>(null);
  const [offer, setOffer] = useState<RFQOfferRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (!rfqId) {
      setError("RFQ tidak ditemukan.");
      setLoading(false);
      return () => { cancelled = true; };
    }

    setLoading(true);
    setError("");
    loadRFQOfferContext(rfqId, mode)
      .then(({ rfq: rfqData, offer: offerData, offerItems }) => {
        if (cancelled) return;
        setRFQ(rfqData as RFQOfferRFQ);
        setOffer(offerData ? { ...offerData, items: offerItems } as RFQOfferRecord : null);
      })
      .catch((reason: any) => {
        if (cancelled) return;
        const message = reason?.response?.data?.message ?? reason?.message;
        setError(Array.isArray(message) ? message.join(" ") : message ?? "Detail penawaran gagal dimuat.");
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [rfqId, mode]);

  return { rfq, offer, loading, error };
}
