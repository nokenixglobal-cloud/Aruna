//================================================================================================
//apps\web\shared\base-features\rfq-center\rfq-participation\services\rfq-participation.service.ts
//================================================================================================

import axios from "@/lib/axios";
import type { RFQMode } from "../../rfq-create/types/rfq.types";

export async function listMyRFQParticipations(mode: RFQMode) {
  const endpoint = `/marketplace/rfqs/${mode.toLowerCase()}/my-rfqs`;
  const first = await axios.get(endpoint, { params: { page: 1, limit: 100 } });
  const firstPage = first.data as { items: Array<Record<string, any>>; pagination?: { totalPages?: number } };
  const totalPages = Math.max(1, Number(firstPage.pagination?.totalPages ?? 1));
  if (totalPages <= 1) return firstPage.items;

  const pages = await Promise.all(Array.from({ length: totalPages - 1 }, (_, index) =>
    axios.get(endpoint, { params: { page: index + 2, limit: 100 } }),
  ));
  return [...firstPage.items, ...pages.flatMap((response) => response.data.items ?? [])];
}
