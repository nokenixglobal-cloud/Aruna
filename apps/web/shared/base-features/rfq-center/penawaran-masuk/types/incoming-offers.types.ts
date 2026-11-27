//=======================================================================================
//apps\web\shared\base-features\rfq-center\penawaran-masuk\types\incoming-offers.types.ts
//=======================================================================================
import type { RFQMode } from "../../rfq-create/types/rfq.types";

export type IncomingRFQOffersPageProps = {
  mode: RFQMode;
  contextId: string;
  rfqId: string;
};

export type IncomingOfferItem = {
  id: string;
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

export type IncomingOfferAttachment = {
  id: string;
  rfq_item_id?: string | null;
  file_kind: "image" | "document";
  original_name: string;
  file_url: string;
  mime_type: string;
  size_bytes: number | string;
};

export type IncomingOffer = {
  id: string;
  bidder_type: "COMPANY" | "TENANT";
  bidder_display_name: string;
  bidder_logo_url?: string | null;
  bidder_company_unit_uuid?: string | null;
  bidder_company_unit_name?: string | null;
  bidder_company_unit_logo?: string | null;
  bidder_name: string;
  offer_price: number | string;
  ppn_rate: number | string;
  ppn_amount: number | string;
  grand_total: number | string;
  duration_days: number | string;
  valid_until?: string | null;
  message: string;
  status: string;
  submitted_at: string;
  updated_at: string;
  items: IncomingOfferItem[];
  attachments: IncomingOfferAttachment[];
  pricing_source?: "INITIAL_OFFER" | "NEGOTIATION";
  negotiation?: {
    round_number: number;
    status: string;
    proposer_type: "OWNER" | "SUPPLIER";
    created_at: string;
    accepted_at?: string | null;
  } | null;
  initial_offer?: {
    offer_price: number | string;
    ppn_rate: number | string;
    ppn_amount: number | string;
    grand_total: number | string;
    duration_days: number | string;
    valid_until?: string | null;
    message?: string | null;
    items: IncomingOfferItem[];
  };
};

export type IncomingOffersResponse = {
  rfq: Record<string, any> & { id: string; title: string; internal_reference?: string };
  offers: IncomingOffer[];
};

export type IncomingOfferStatusStyle = { label: string; className: string };
