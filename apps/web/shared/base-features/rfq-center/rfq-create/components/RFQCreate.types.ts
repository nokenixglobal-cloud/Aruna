//=================================================================================
//apps\web\shared\base-features\rfq-center\rfq-create\components\RFQCreate.types.ts
//=================================================================================

export type RFQType = "terbuka" | "tertutup";
export type ProcurementType = "barang" | "jasa" | "both" | null;
export type ProcurementMethod = "tender" | "nego" | null;
export type TaxTreatment = "include_tax" | "exclude_tax" | "no_tax" | "";

export type RFQBarangItemDraft = {
  id: number;
  name: string;
  brandId: string;
  brandName: string;
  quantity: string;
  unitId: string;
  unitName: string;
};

export type RFQJasaItemDraft = {
  id: number;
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
  invitedSupplierUuids: string[];
  attachments: RFQAttachmentsDraft;
};

export type RFQDraftPayload = {
  rfq_type: RFQType;
  internal_reference: string;
  procurement_method: Exclude<ProcurementMethod, null>;
  procurement_type: Exclude<ProcurementType, null>;
  title: string;
  duration_days: number;
  estimated_budget: number | null;
  scope: string;
  technical_specification: string | null;
  items: Array<{
    item_type: "barang" | "jasa";
    name: string;
    brand_id: string | null;
    brand_name: string | null;
    quantity: number;
    product_unit_id: string;
    unit_name: string;
    estimated_price: number | null;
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
    payment_scheme:
      | { mode: "CASH" }
      | { mode: "INSTALLMENT"; down_payment_percent: number; installment_percentages: [number, number, number] };
  };
  invited_supplier_uuids: string[];
};

export type RFQDraftSubmission = {
  payload: RFQDraftPayload;
  attachments: RFQAttachmentsDraft;
};

const toNumberOrNull = (value: string): number | null => {
  // TextInput mengirim angka mentah untuk format ribuan dan decimal2.
  const normalized = value.trim().replace(/,/g, "");
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
};

export function validateRFQCreateForm(form: RFQCreateFormState): string[] {
  const errors: string[] = [];
  if (!form.rfqType) errors.push("Pilih tipe RFQ.");
  if (!form.procurementType) errors.push("Pilih jenis pengadaan.");
  if (!form.procurementMethod) errors.push("Pilih metode pengadaan.");
  if (!form.internalReference.trim()) errors.push("Nomor referensi internal wajib diisi.");
  if (!form.title.trim()) errors.push("Judul RFQ wajib diisi.");
  const duration = Number(form.durationDays);
  if (!Number.isInteger(duration) || duration <= 0) errors.push("Jangka waktu pekerjaan harus berupa jumlah hari bulat lebih dari nol.");
  if (form.estimatedBudget.trim() && (toNumberOrNull(form.estimatedBudget) ?? 0) <= 0) errors.push("Estimasi budget harus lebih dari nol jika diisi.");
  if (!form.scope.trim()) errors.push("Ruang lingkup pekerjaan wajib diisi.");

  if (form.procurementType === "barang" || form.procurementType === "both") {
    if (form.barangItems.length === 0) errors.push("Tambahkan setidaknya satu item barang.");
    if (form.barangItems.some((item) => !item.name.trim() || !item.unitId || !item.unitName.trim() || (toNumberOrNull(item.quantity) ?? 0) <= 0)) {
      errors.push("Lengkapi nama, jumlah, dan satuan setiap item barang.");
    }
  }
  if (form.procurementType === "jasa" || form.procurementType === "both") {
    if (form.jasaItems.length === 0) errors.push("Tambahkan setidaknya satu item pekerjaan.");
    if (form.jasaItems.some((item) => !item.name.trim() || !item.unitId || !item.unitName.trim() || (toNumberOrNull(item.quantity) ?? 0) <= 0)) {
      errors.push("Lengkapi nama, jumlah, dan satuan setiap item pekerjaan.");
    }
    if (form.jasaItems.some((item) => item.estimatedPrice.trim() && (toNumberOrNull(item.estimatedPrice) ?? 0) <= 0)) {
      errors.push("Estimasi harga item pekerjaan harus lebih dari nol jika diisi.");
    }
  }

  const { provinceId, cityId, districtId, villageId, addressLine, postalCode } = form.location;
  if (!provinceId || !cityId || !districtId || !villageId || !addressLine.trim() || !/^\d{5}$/.test(postalCode)) {
    errors.push("Lengkapi wilayah, alamat singkat, dan kode pos 5 digit.");
  }
  if (!form.offerTerms.submissionDeadline) errors.push("Tentukan batas akhir pengiriman penawaran.");
  if (!form.offerTerms.taxTreatment) errors.push("Tentukan harga penawaran termasuk pajak atau belum.");
  if (form.offerTerms.paymentMode === "INSTALLMENT") {
    const percentages = [form.offerTerms.downPaymentPercent, ...form.offerTerms.installmentPercentages].map((value) => value.trim() ? Number(value) : 0);
    if (percentages.some((value) => !Number.isFinite(value) || value < 0 || value > 100)) errors.push("Persentase DP dan termin harus berada di antara 0% sampai 100%.");
    else if (!percentages.some((value) => value > 0)) errors.push("Isi setidaknya satu alokasi DP atau termin.");
    else if (percentages.some((value) => Math.abs(value * 100 - Math.round(value * 100)) > 0.000001)) errors.push("Persentase DP dan termin maksimal memiliki dua angka desimal.");
    else if (percentages.reduce((total, value) => total + Math.round(value * 100), 0) !== 10_000) errors.push("Total DP dan termin harus tepat 100%.");
  }
  if (form.rfqType === "tertutup" && form.invitedSupplierUuids.length === 0) errors.push("Undang setidaknya satu supplier untuk RFQ tertutup.");
  return errors;
}
export function buildRFQDraftPayload(form: RFQCreateFormState): RFQDraftPayload | null {
  if (validateRFQCreateForm(form).length > 0 || !form.rfqType || !form.procurementType || !form.procurementMethod || !form.offerTerms.taxTreatment) {
    return null;
  }

  const items: RFQDraftPayload["items"] = [];
  if (form.procurementType === "barang" || form.procurementType === "both") {
    items.push(...form.barangItems.map((item) => ({
      item_type: "barang" as const,
      name: item.name.trim(),
      brand_id: item.brandId || null,
      brand_name: item.brandName.trim() || null,
      quantity: toNumberOrNull(item.quantity) ?? 0,
      product_unit_id: item.unitId,
      unit_name: item.unitName.trim(),
      estimated_price: null,
    })));
  }
  if (form.procurementType === "jasa" || form.procurementType === "both") {
    items.push(...form.jasaItems.map((item) => ({
      item_type: "jasa" as const,
      name: item.name.trim(),
      brand_id: null,
      brand_name: null,
      quantity: toNumberOrNull(item.quantity) ?? 0,
      product_unit_id: item.unitId,
      unit_name: item.unitName.trim(),
      estimated_price: toNumberOrNull(item.estimatedPrice),
    })));
  }

  return {
    rfq_type: form.rfqType,
    internal_reference: form.internalReference.trim(),
    procurement_method: form.procurementMethod,
    procurement_type: form.procurementType,
    title: form.title.trim(),
    duration_days: Number(form.durationDays),
    estimated_budget: toNumberOrNull(form.estimatedBudget),
    scope: form.scope.trim(),
    technical_specification: form.technicalSpecification.trim() || null,
    items,
    location: {
      province_id: form.location.provinceId,
      city_id: form.location.cityId,
      district_id: form.location.districtId,
      village_id: form.location.villageId,
      address_line: form.location.addressLine.trim(),
      postal_code: form.location.postalCode.trim(),
      latitude: form.location.coordinates?.lat ?? null,
      longitude: form.location.coordinates?.lng ?? null,
    },
    offer_terms: {
      submission_deadline: form.offerTerms.submissionDeadline,
      tax_treatment: form.offerTerms.taxTreatment,
      payment_scheme: form.offerTerms.paymentMode === "INSTALLMENT"
        ? {
            mode: "INSTALLMENT",
            down_payment_percent: Number(form.offerTerms.downPaymentPercent || 0),
            installment_percentages: form.offerTerms.installmentPercentages.map((value) => Number(value || 0)) as [number, number, number],
          }
        : { mode: "CASH" },
    },
    invited_supplier_uuids: form.rfqType === "tertutup" ? form.invitedSupplierUuids : [],
  };
}

export function buildRFQDraftSubmission(form: RFQCreateFormState): RFQDraftSubmission | null {
  const payload = buildRFQDraftPayload(form);
  if (!payload) return null;

  return {
    payload,
    attachments: {
      images: [...form.attachments.images],
      documents: [...form.attachments.documents],
    },
  };
}

