//==========================================================================================
//apps\web\shared\base-features\rfq-center\rfq-management\services\rfq-management.service.ts
//==========================================================================================

import { listRFQs, publishRFQ } from "../../rfq-create/services/rfq.service";
import type { RFQMode } from "../../rfq-create/types/rfq.types";

export async function getManagedRFQs(mode: RFQMode) {
  const firstPage = await listRFQs(mode, { limit: "100", page: "1" });
  const remainingPages = Number(firstPage.pagination?.totalPages ?? 1) - 1;
  if (remainingPages <= 0) return firstPage.items;
  const rest = await Promise.all(Array.from({ length: remainingPages }, (_, index) =>
    listRFQs(mode, { limit: "100", page: String(index + 2) }),
  ));
  return [...firstPage.items, ...rest.flatMap((result) => result.items)];
}

export function publishManagedRFQ(mode: RFQMode, rfqId: string) {
  return publishRFQ(mode, rfqId);
}
