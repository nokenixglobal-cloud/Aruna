//============================================================================================
//apps\web\shared\base-features\rfq-center\penawaran-masuk\services\incoming-offers.service.ts
//============================================================================================

import axios from "@/lib/axios";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { IncomingOffersResponse } from "../types/incoming-offers.types";

export async function getIncomingRFQOffers(mode: RFQMode, rfqId: string) {
  const { data } = await axios.get(
    `/marketplace/rfqs/${mode.toLowerCase()}/mine/${encodeURIComponent(rfqId)}/offers`,
  );
  return data as IncomingOffersResponse;
}
