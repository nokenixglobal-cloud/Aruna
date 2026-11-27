//======================================================================================
//apps\web\shared\base-features\rfq-center\negosiasi\services\rfq-negotiation.service.ts
//======================================================================================

import axios from "@/lib/axios";
import type { RFQNegotiationContext } from "../types/rfq-negotiation.types";
import type { RFQMode } from "../../rfq-create/types/rfq.types";

export async function getRFQNegotiations(mode: RFQMode) {
  const { data } = await axios.get(`/marketplace/rfqs/${mode.toLowerCase()}/negotiations`);
  return data as { items: import("../types/rfq-negotiation.types").RFQNegotiationListItem[] };
}

export async function getRFQNegotiation(rfqId: string, offerId: string) {
  const { data } = await axios.get(`/marketplace/rfqs/negotiations/${encodeURIComponent(rfqId)}/${encodeURIComponent(offerId)}`);
  return data as RFQNegotiationContext;
}

export async function submitRFQNegotiationRound(rfqId: string, offerId: string, payload: {
  items: Array<{ rfq_item_id: string; unit_price: number }>;
  duration_days: number;
  valid_until: string;
  ppn_rate: number;
  message: string;
}) {
  const { data } = await axios.post(`/marketplace/rfqs/negotiations/${encodeURIComponent(rfqId)}/${encodeURIComponent(offerId)}/rounds`, payload);
  return data;
}

export async function acceptRFQNegotiationRound(rfqId: string, offerId: string) {
  const { data } = await axios.post(`/marketplace/rfqs/negotiations/${encodeURIComponent(rfqId)}/${encodeURIComponent(offerId)}/accept`);
  return data;
}

export async function startRFQNegotiationChat(rfqId: string, offerId: string) {
  const { data } = await axios.post(`/marketplace/rfqs/negotiations/${encodeURIComponent(rfqId)}/${encodeURIComponent(offerId)}/chat`);
  return data as { conversation_id: string; chat_url: string };
}
