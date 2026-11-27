//=================================================================================
//apps\web\shared\base-features\rfq-center\kontrak\services\rfq-contract.service.ts
//=================================================================================
import axios from "@/lib/axios";
import { getRFQNegotiations } from "../../negosiasi/services/rfq-negotiation.service";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { RFQAcceptedAgreement } from "../types/rfq-contract.types";

export async function getAcceptedRFQAgreements(mode: RFQMode) {
  const result = await getRFQNegotiations(mode);
  return (result.items ?? []).filter((item): item is RFQAcceptedAgreement => item.latest_round_status === "ACCEPTED");
}

export async function downloadRFQContractPdf(rfqId: string, offerId: string, reference?: string | null) {
  const { data } = await axios.get(
    `/marketplace/rfqs/negotiations/${encodeURIComponent(rfqId)}/${encodeURIComponent(offerId)}/contract`,
    { responseType: "blob" },
  );
  const blob = data instanceof Blob ? data : new Blob([data], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const safeReference = String(reference || rfqId.slice(0, 8)).replace(/[^a-zA-Z0-9_-]/g, "-");
  anchor.href = url;
  anchor.download = `SPK-${safeReference}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
