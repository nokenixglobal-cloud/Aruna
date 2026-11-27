//=================================================================================
//apps\web\shared\base-features\rfq-center\negosiasi\types\rfq-negotiation.types.ts
//=================================================================================

import type { RFQMode } from "../../rfq-create/types/rfq.types";

export type RFQNegotiationPageProps = {
  mode: RFQMode;
  contextId: string;
  rfqId: string;
  offerId: string;
};

export type RFQNegotiationListItem = {
  rfq_id: string;
  offer_id: string;
  title: string;
  internal_reference?: string | null;
  cover_image_url?: string | null;
  cover_image_name?: string | null;
  is_owner: boolean;
  owner_name: string;
  bidder_name: string;
  counterpart_name: string;
  round_number?: number | null;
  proposer_type?: "OWNER" | "SUPPLIER" | null;
  latest_grand_total?: number | string | null;
  latest_round_status?: string | null;
  latest_message?: string | null;
  latest_round_at?: string | null;
  latest_accepted_at?: string | null;
  round_count: number;
  conversation_id?: string | null;
  activity_at?: string | null;
};

export type RFQNegotiationItem = {
  id: string;
  name: string;
  item_type: string;
  quantity: number | string;
  unit_name: string;
};

export type RFQNegotiationQuotedItem = {
  id?: string;
  rfq_item_id: string;
  item_name: string;
  quantity: number | string;
  unit_name: string;
  unit_price: number | string;
  line_total: number | string;
};

export type RFQNegotiationRound = {
  id: string;
  round_number: number;
  proposer_type: "OWNER" | "SUPPLIER";
  total_amount: number | string;
  ppn_rate: number | string;
  ppn_amount: number | string;
  grand_total: number | string;
  duration_days: number | string;
  valid_until: string;
  message: string;
  items: Array<RFQNegotiationQuotedItem & { original_unit_price?: number | string }>;
  status: string;
  created_at: string;
  proposer_name?: string | null;
  accepted_by?: string | null;
  accepted_at?: string | null;
  accepted_by_user_name?: string | null;
  accepted_party_name?: string | null;
};

export type RFQNegotiationContext = {
  rfq: {
    id: string;
    title: string;
    internal_reference: string;
    procurement_method: string;
    status: string;
    submission_deadline: string;
    owner_name: string;
  };
  offer: {
    id: string;
    bidder_type: "COMPANY" | "TENANT";
    bidder_display_name: string;
    bidder_logo_url?: string | null;
    offer_price: number | string;
    ppn_rate: number | string;
    ppn_amount: number | string;
    grand_total: number | string;
    duration_days: number | string;
    valid_until: string;
    message: string;
    status: string;
    submitted_at: string;
    items: RFQNegotiationQuotedItem[];
    attachments: Array<Record<string, any>>;
  };
  items: RFQNegotiationItem[];
  rounds: RFQNegotiationRound[];
  conversation_id: string | null;
  is_owner: boolean;
  current_user_id: string;
  tax_treatment: string;
};

export type RFQNegotiationDraft = {
  prices: Record<string, string>;
  durationDays: string;
  validUntil: string;
  ppnRate: string;
  message: string;
};
