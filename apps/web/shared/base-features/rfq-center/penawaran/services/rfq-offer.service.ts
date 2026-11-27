//================================================================================
//apps\web\shared\base-features\rfq-center\penawaran\services\rfq-offer.service.ts
//================================================================================

import {
  getMyRFQOffer,
  getRFQCatalogProducts,
  submitRFQOffer,
} from "../../rfq-create/services/rfq.service";
import { getPublicRFQ } from "../../rfq-marketplace/services/rfq-marketplace.service";
import { fetchCompanyUnits } from "@/app/dashboard/(company)/company-profile/unit-usaha/services/companyUnit.service";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { RFQOfferDraft, RFQOfferItemDraft, RFQOfferPaymentAccount } from "../types/rfq-offer.types";
import axios from "@/lib/axios";

export async function loadRFQOfferContext(rfqId: string, mode: RFQMode, contextId = "") {
  const existing = await getMyRFQOffer(rfqId, mode);
  const rfq = existing.rfq ?? await getPublicRFQ(rfqId);
  const companyUnits = mode === "COMPANY" && contextId
    ? (await fetchCompanyUnits()).filter((unit) => unit.is_active !== false && unit.unit_uuid)
    : [];
  return { rfq, offer: existing.offer, offerItems: existing.items ?? [], draft: existing.draft ?? null, companyUnits };
}

export async function saveRFQOfferDraft(rfqId: string, mode: RFQMode, draft: RFQOfferDraft) {
  const { documents, ...persistedDraft } = draft;
  void documents;
  const { data } = await axios.post(`/marketplace/rfqs/public/${encodeURIComponent(rfqId)}/offer-draft`, {
    mode: mode.toLowerCase(),
    draft: persistedDraft,
  });
  return data;
}

export async function loadRFQOfferProducts(mode: RFQMode, contextId: string, companyUnitUuid?: string) {
  return getRFQCatalogProducts(mode, contextId, mode === "COMPANY" ? companyUnitUuid : undefined);
}

export async function loadRFQOfferPaymentAccounts(rfqId: string, mode: RFQMode, companyUnitUuid?: string) {
  const { data } = await axios.get<RFQOfferPaymentAccount[]>(
    `/marketplace/rfqs/public/${encodeURIComponent(rfqId)}/offer-payment-accounts`,
    { params: { mode: mode.toLowerCase(), bidder_company_unit_uuid: companyUnitUuid || undefined } },
  );
  return Array.isArray(data) ? data : [];
}

export async function loadRFQOfferSystemIdentity() {
  const { data } = await axios.get<any>("/system/company");
  return data?.data ?? data ?? null;
}

export async function saveRFQOffer(
  rfqId: string,
  mode: RFQMode,
  payload: {
    draft: RFQOfferDraft;
    items: RFQOfferItemDraft[];
    duration_days: number;
    valid_until: string;
    ppn_rate: number;
    payment_account_id: string | null;
    bidder_company_unit_uuid: string | null;
    technical_specification: string;
    catalogProductIds: Record<string, string>;
    catalogProductUnitIds: Record<string, string>;
  },
) {
  const { draft, catalogProductIds, catalogProductUnitIds, ...details } = payload;
  return submitRFQOffer(rfqId, {
    mode,
    ...details,
    message: "",
    payment_account_id: details.payment_account_id,
    bidder_company_unit_uuid: details.bidder_company_unit_uuid,
    technical_specification: details.technical_specification,
    items: details.items.map((item) => ({
      ...item,
      catalog_product_id: catalogProductIds[item.rfq_item_id] || null,
      catalog_product_unit_id: catalogProductUnitIds[item.rfq_item_id] || null,
    })),
    documents: draft.documents,
    itemImages: [],
    retained_attachment_ids: draft.retainedAttachmentIds,
  });
}
