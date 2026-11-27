//===========================================================================
//apps\web\shared\base-features\rfq-center\penawaran\types\rfq-offer.types.ts
//===========================================================================

import type { RFQMode } from "../../rfq-create/types/rfq.types";

export type RFQOfferSubmissionPageProps = {
  mode: RFQMode;
  rfqId: string;
  contextId: string;
  bidderName?: string;
  bidderLogoUrl?: string | null;
};

export type RFQOfferDraft = {
  itemPrices: Record<string, string>;
  itemQuantities: Record<string, string>;
  catalogProductIds: Record<string, string>;
  catalogProductUnitIds: Record<string, string>;
  activeGoodsItemIds: string[];
  bidderCompanyUnitUuid: string;
  durationDays: string;
  validUntil: string;
  ppnRate: string;
  paymentAccountId: string;
  technicalSpecification: string;
  documents: File[];
  retainedAttachmentIds: string[];
};

export type RFQOfferAttachment = {
  id: string;
  rfq_item_id?: string | null;
  file_kind: "image" | "document";
  original_name: string;
  file_url: string;
  mime_type: string;
  size_bytes: number;
};

export type RFQOfferItemDraft = {
  rfq_item_id: string;
  quantity: number;
  unit_price: number;
};

export type RFQOfferLineRecord = {
  rfq_item_id: string;
  item_name: string;
  quantity: number | string;
  unit_name: string;
  unit_price: number | string;
  line_total: number | string;
  catalog_product_id?: string | null;
  catalog_product_unit_id?: string | null;
  catalog_product_name?: string | null;
  catalog_brand_name?: string | null;
  catalog_product_image_url?: string | null;
};

export type RFQOfferRecord = {
  id?: string;
  offer_price: number | string;
  ppn_rate?: number | string;
  ppn_amount?: number | string;
  grand_total?: number | string;
  duration_days: number | string;
  valid_until?: string | null;
  message: string;
  items?: RFQOfferLineRecord[];
  attachments?: RFQOfferAttachment[];
  status?: string;
  submitted_at?: string;
  updated_at?: string;
  bidder_company_unit_uuid?: string | null;
  bidder_company_unit_name?: string | null;
  bidder_company_unit_logo?: string | null;
  bidder_technical_specification?: string | null;
  payment_account_id?: string | null;
  payment_account_type?: "BANK" | "KAS" | null;
  payment_account_name?: string | null;
  payment_account_code?: string | null;
  payment_bank_name?: string | null;
  payment_account_number?: string | null;
  payment_account_holder_name?: string | null;
};

export type RFQOfferPaymentAccount = {
  id: string;
  account_name: string;
  account_code?: string | null;
  account_type: "BANK" | "KAS";
  bank_name?: string | null;
  account_number?: string | null;
  account_holder_name?: string | null;
};

export type RFQOfferRFQ = Record<string, any> & {
  id: string;
  title: string;
  internal_reference: string;
  procurement_type: string;
  procurement_method: string;
  owner_name?: string | null;
  owner_logo_url?: string | null;
  owner_type?: "COMPANY" | "TENANT" | null;
  submission_deadline: string;
  items?: Array<Record<string, any> & { id: string; quantity: number | string; unit_name: string; name: string }>;
  attachments?: Array<Record<string, any>>;
};
