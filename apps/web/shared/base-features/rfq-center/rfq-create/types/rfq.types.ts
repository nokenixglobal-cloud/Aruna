export type RFQMode = "COMPANY" | "TENANT";
export type RFQType = "terbuka" | "tertutup";
export type ProcurementType = "barang" | "jasa" | "both" | null;
export type ProcurementMethod = "tender" | "nego" | null;
export type TaxTreatment = "include_tax" | "exclude_tax" | "no_tax" | "";
export type RFQPaymentScheme =
  | { mode: "CASH" }
  | {
      mode: "INSTALLMENT";
      down_payment_percent: number;
      installment_percentages: [number, number, number];
    };

export type RFQSelectOption = {
  label: string;
  value: string;
  name: string;
};

export type RFQInviteeType = "COMPANY" | "COMPANY_UNIT" | "TENANT";

export type RFQInvitee = {
  entity_type: RFQInviteeType;
  entity_id: string;
  name: string;
  account_id?: string;
  company_name?: string | null;
  province_name: string;
  kabupaten_name: string;
};

export type RFQBarangItemDraft = {
  id: number;
  rfqItemId?: string;
  existingImageAttachmentId?: string;
  existingImageUrl?: string;
  name: string;
  brandId: string;
  brandName: string;
  catalogProductId?: string;
  catalogImageUrl?: string;
  quantity: string;
  unitId: string;
  unitName: string;
  imageFile: File | null;
};

export type RFQJasaItemDraft = {
  id: number;
  rfqItemId?: string;
  name: string;
  quantity: string;
  unitId: string;
  unitName: string;
  estimatedPrice: string;
};

export type RFQLocationDraft = {
  provinceId: string;
  cityId: string;
  districtId: string;
  villageId: string;
  addressLine: string;
  postalCode: string;
  coordinates: { lat: number; lng: number } | null;
};

export type RFQOfferTermsDraft = {
  submissionDeadline: string;
  taxTreatment: TaxTreatment;
  paymentMode: "CASH" | "INSTALLMENT";
  downPaymentPercent: string;
  installmentPercentages: [string, string, string];
};

export type RFQAttachmentsDraft = {
  images: File[];
  documents: File[];
};

export type RFQCreateFormState = {
  rfqType: RFQType | null;
  requestingScope: "COMPANY" | "UNIT";
  requestingUnitUuid: string;
  useProductCatalog: boolean;
  retainedAttachmentIds: string[];
  internalReference: string;
  procurementMethod: ProcurementMethod;
  procurementType: ProcurementType;
  title: string;
  durationDays: string;
  estimatedBudget: string;
  scope: string;
  barangItems: RFQBarangItemDraft[];
  technicalSpecification: string;
  jasaItems: RFQJasaItemDraft[];
  location: RFQLocationDraft;
  offerTerms: RFQOfferTermsDraft;
  invitedRecipients: RFQInvitee[];
  attachments: RFQAttachmentsDraft;
};

export type RFQDraftPayload = {
  rfq_type: RFQType;
  requesting_unit_uuid: string | null;
  internal_reference: string;
  procurement_method: Exclude<ProcurementMethod, null>;
  procurement_type: Exclude<ProcurementType, null>;
  title: string;
  duration_days: number;
  estimated_budget: number | null;
  scope: string;
  technical_specification: string | null;
  items: Array<{
    id?: string;
    item_type: "barang" | "jasa";
    name: string;
    brand_id: string | null;
    brand_name: string | null;
    quantity: number;
    product_unit_id: string;
    unit_name: string;
    estimated_price: number | null;
    source_product_id?: string | null;
    product_image_url?: string | null;
  }>;
  location: {
    province_id: string;
    city_id: string;
    district_id: string;
    village_id: string;
    address_line: string;
    postal_code: string;
    latitude: number | null;
    longitude: number | null;
  };
  offer_terms: {
    submission_deadline: string;
    tax_treatment: Exclude<TaxTreatment, "">;
    payment_scheme: RFQPaymentScheme;
  };
  invited_recipients: Array<{ entity_type: RFQInviteeType; entity_id: string }>;
};

export type RFQDraftSubmission = {
  payload: RFQDraftPayload;
  attachments: RFQAttachmentsDraft & {
    itemImages: Array<{ itemIndex: number; file: File }>;
    retainedAttachmentIds: string[];
  };
};

export type RFQCreatePageProps =
  | { mode: "COMPANY"; companyId: string; draftId?: string }
  | { mode: "TENANT"; tenantId: string; draftId?: string };

export type RFQExistingAttachment = {
  id: string;
  file_kind: "image" | "document";
  original_name: string;
  file_url: string;
  rfq_item_id?: string | null;
};

export type RFQCreateReferences = {
  brands: RFQSelectOption[];
  productUnits: RFQSelectOption[];
  companyUnits: RFQSelectOption[];
};
