//=============================================================================
//apps\web\shared\base-features\rfq-center\kontrak\types\rfq-contract.types.ts
//=============================================================================

import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { RFQNegotiationListItem } from "../../negosiasi/types/rfq-negotiation.types";

export type RFQContractsPageProps = { mode: RFQMode; contextId: string };
export type RFQAcceptedAgreement = RFQNegotiationListItem & { latest_round_status: "ACCEPTED" };
