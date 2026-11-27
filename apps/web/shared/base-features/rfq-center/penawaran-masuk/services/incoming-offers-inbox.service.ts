import { getManagedRFQs } from "../../rfq-management/services/rfq-management.service";
import { mapManagedRFQ } from "../../rfq-management/utils/rfq-management.utils";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { IncomingOffersInboxItem } from "../types/incoming-offers-inbox.types";

export async function getIncomingOffersInbox(mode: RFQMode): Promise<IncomingOffersInboxItem[]> {
  const rows = await getManagedRFQs(mode);
  return rows.map(mapManagedRFQ).filter((rfq) => rfq.offers > 0);
}
