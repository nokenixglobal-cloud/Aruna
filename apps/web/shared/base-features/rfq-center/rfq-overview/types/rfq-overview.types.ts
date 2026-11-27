//=================================================================================
//apps\web\shared\base-features\rfq-center\rfq-overview\types\rfq-overview.types.ts
//=================================================================================
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { ManagedRFQ } from "../../rfq-management/types/rfq-management.types";
import type { RFQNegotiationListItem } from "../../negosiasi/types/rfq-negotiation.types";
import type { RFQExecutionRecord } from "../../execution-shared/types/rfq-execution.types";

export type RFQOverviewPageProps = { mode: RFQMode; contextId: string };

export type RFQOverviewData = {
  rfqs: ManagedRFQ[];
  negotiations: RFQNegotiationListItem[];
  executions: RFQExecutionRecord[];
  warnings: string[];
};

export type RFQOverviewMetrics = {
  totalRFQs: number;
  draftRFQs: number;
  publishedRFQs: number;
  closedRFQs: number;
  offers: number;
  activeNegotiations: number;
  acceptedNegotiations: number;
  activeExecutions: number;
  completedExecutions: number;
};
