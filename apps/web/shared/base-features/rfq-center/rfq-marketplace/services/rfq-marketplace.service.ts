//============================================================================================
//apps\web\shared\base-features\rfq-center\rfq-marketplace\services\rfq-marketplace.service.ts
//============================================================================================

import axios from "@/lib/axios";
import type { RFQMarketplaceMode, PublicRFQRecord } from "../types/rfq-marketplace.types";

export async function listPublicRFQs(params: Record<string, string> = {}) {
  const { data } = await axios.get("/marketplace/rfqs/public", { params });
  return data as { items: PublicRFQRecord[]; pagination: { page: number; limit: number } };
}

export async function listMyRFQIds(mode: RFQMarketplaceMode) {
  const endpoint = `/marketplace/rfqs/${mode.toLowerCase()}/my-rfqs`;
  const first = await axios.get(endpoint, { params: { page: 1, limit: 100 } });
  const firstPage = first.data as { items?: Array<{ rfq_id?: string }>; pagination?: { totalPages?: number } };
  const totalPages = Math.max(1, Number(firstPage.pagination?.totalPages ?? 1));
  const pages = totalPages > 1
    ? await Promise.all(Array.from({ length: totalPages - 1 }, (_, index) =>
      axios.get(endpoint, { params: { page: index + 2, limit: 100 } }),
    ))
    : [];
  return [...(firstPage.items ?? []), ...pages.flatMap((response) => response.data?.items ?? [])]
    .map((item) => String(item.rfq_id ?? ""))
    .filter(Boolean);
}

export async function getPublicRFQ(rfqId: string) {
  const { data } = await axios.get(`/marketplace/rfqs/public/${encodeURIComponent(rfqId)}`);
  return data as PublicRFQRecord;
}

export async function getMyRFQFollow(rfqId: string, mode: RFQMarketplaceMode) {
  const { data } = await axios.get(`/marketplace/rfqs/public/${encodeURIComponent(rfqId)}/my-follow`, {
    params: { mode: mode.toLowerCase() },
  });
  return data as { followed: boolean; followed_at: string | null };
}

export async function followRFQ(rfqId: string, mode: RFQMarketplaceMode) {
  const { data } = await axios.post(`/marketplace/rfqs/public/${encodeURIComponent(rfqId)}/follow`, { mode: mode.toLowerCase() });
  return data as { followed: boolean; followed_at: string | null };
}

export async function unfollowRFQ(rfqId: string, mode: RFQMarketplaceMode) {
  const { data } = await axios.delete(`/marketplace/rfqs/public/${encodeURIComponent(rfqId)}/follow`, {
    params: { mode: mode.toLowerCase() },
  });
  return data as { followed: boolean };
}
