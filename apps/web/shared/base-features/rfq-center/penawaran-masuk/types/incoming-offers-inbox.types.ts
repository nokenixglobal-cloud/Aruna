import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { ManagedRFQ } from "../../rfq-management/types/rfq-management.types";

export type IncomingOffersInboxPageProps = {
  mode: RFQMode;
  contextId: string;
};

export type IncomingOffersInboxItem = ManagedRFQ;

export type IncomingOffersInboxSummary = {
  rfqCount: number;
  offerCount: number;
  openRFQCount: number;
};
