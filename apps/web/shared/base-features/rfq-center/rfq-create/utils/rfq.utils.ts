import type {
  RFQCreateFormState,
  RFQDraftPayload,
  RFQDraftSubmission,
} from "../types/rfq.types";

export function generateRFQInternalReference(): string {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const uniquePart = globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()
    : Math.random().toString(36).slice(2, 8).toUpperCase();

  return `RFQ-${datePart}-${uniquePart}`;
}

const toNumberOrNull = (value: string): number | null => {
  const normalized = value.trim().replace(/,/g, "");
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
};

const toBudgetOrNull = (value: string): number | null => {
  const digits = value.trim().replace(/\D/g, "");
  if (!digits) return null;
  const parsed = Number(digits);
  return Number.isSafeInteger(parsed) ? parsed : null;
};

export function validateRFQCreateForm(form: RFQCreateFormState): string[] {
  const errors: string[] = [];
  if (!form.rfqType) errors.push("Pilih tipe RFQ.");
  if (!form.procurementType) errors.push("Pilih jenis pengadaan.");
  if (form.requestingScope === "UNIT" && !form.requestingUnitUuid) errors.push("Pilih unit usaha yang memiliki kebutuhan RFQ ini.");
  if (!form.procurementMethod) errors.push("Pilih metode pengadaan.");
  if (!form.internalReference.trim()) errors.push("Nomor referensi internal wajib diisi.");
  if (!form.title.trim()) errors.push("Judul RFQ wajib diisi.");

  const duration = Number(form.durationDays);
  if (!Number.isInteger(duration) || duration <= 0) {
    errors.push("Jangka waktu pekerjaan harus berupa jumlah hari bulat lebih dari nol.");
  }
  if (form.estimatedBudget.trim() && (toBudgetOrNull(form.estimatedBudget) ?? 0) <= 0) {
    errors.push("Estimasi budget harus lebih dari nol jika diisi.");
  }
  if (!form.scope.trim()) errors.push("Ruang lingkup pekerjaan wajib diisi.");

  if (form.procurementType === "barang" || form.procurementType === "both") {
    if (form.barangItems.length === 0) errors.push("Tambahkan setidaknya satu item barang.");
    if (form.barangItems.some((item) =>
      !item.name.trim() || !item.unitId || !item.unitName.trim() || (toNumberOrNull(item.quantity) ?? 0) <= 0,
    )) {
      errors.push("Lengkapi nama, jumlah, dan satuan setiap item barang.");
    }
    if (form.useProductCatalog && form.barangItems.some((item) => !item.catalogProductId)) {
      errors.push("Pilih produk dari katalog untuk setiap item barang.");
    }
  }
  if (form.procurementType === "jasa" || form.procurementType === "both") {
    if (form.jasaItems.length === 0) errors.push("Tambahkan setidaknya satu item pekerjaan.");
    if (form.jasaItems.some((item) =>
      !item.name.trim() || !item.unitId || !item.unitName.trim() || (toNumberOrNull(item.quantity) ?? 0) <= 0,
    )) {
      errors.push("Lengkapi nama, jumlah, dan satuan setiap item pekerjaan.");
    }
    if (form.jasaItems.some((item) =>
      item.estimatedPrice.trim() && (toNumberOrNull(item.estimatedPrice) ?? 0) <= 0,
    )) {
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
    const percentages = [form.offerTerms.downPaymentPercent, ...form.offerTerms.installmentPercentages]
      .map((value) => value.trim() ? Number(value) : 0);
    if (percentages.some((value) => !Number.isFinite(value) || value < 0 || value > 100)) {
      errors.push("Persentase DP dan termin harus berada di antara 0% sampai 100%.");
    } else if (!percentages.some((value) => value > 0)) {
      errors.push("Isi setidaknya satu alokasi DP atau termin.");
    } else if (percentages.some((value) => Math.abs(value * 100 - Math.round(value * 100)) > 0.000001)) {
      errors.push("Persentase DP dan termin maksimal memiliki dua angka desimal.");
    } else if (percentages.reduce((total, value) => total + Math.round(value * 100), 0) !== 10_000) {
      errors.push("Total DP dan termin harus tepat 100%.");
    }
  }
  if (form.rfqType === "tertutup" && form.invitedRecipients.length === 0) {
    errors.push("Undang setidaknya satu Company atau Tenant untuk RFQ tertutup.");
  }
  return errors;
}

export function buildRFQDraftPayload(form: RFQCreateFormState): RFQDraftPayload | null {
  if (
    validateRFQCreateForm(form).length > 0 ||
    !form.rfqType ||
    !form.procurementType ||
    !form.procurementMethod ||
    !form.offerTerms.taxTreatment
  ) {
    return null;
  }

  const items: RFQDraftPayload["items"] = [];
  if (form.procurementType === "barang" || form.procurementType === "both") {
    items.push(...form.barangItems.map((item) => ({
      ...(item.rfqItemId ? { id: item.rfqItemId } : {}),
      item_type: "barang" as const,
      name: item.name.trim(),
      brand_id: item.brandId || null,
      brand_name: item.brandName.trim() || null,
      quantity: toNumberOrNull(item.quantity) ?? 0,
      product_unit_id: item.unitId,
      unit_name: item.unitName.trim(),
      estimated_price: null,
      source_product_id: form.useProductCatalog ? item.catalogProductId || null : null,
      product_image_url: form.useProductCatalog ? item.catalogImageUrl || null : null,
    })));
  }
  if (form.procurementType === "jasa" || form.procurementType === "both") {
    items.push(...form.jasaItems.map((item) => ({
      ...(item.rfqItemId ? { id: item.rfqItemId } : {}),
      item_type: "jasa" as const,
      name: item.name.trim(),
      brand_id: null,
      brand_name: null,
      quantity: toNumberOrNull(item.quantity) ?? 0,
      product_unit_id: item.unitId,
      unit_name: item.unitName.trim(),
      estimated_price: toNumberOrNull(item.estimatedPrice),
      source_product_id: null,
      product_image_url: null,
    })));
  }

  return {
    rfq_type: form.rfqType,
    requesting_unit_uuid: form.requestingScope === "UNIT" ? form.requestingUnitUuid : null,
    internal_reference: form.internalReference.trim(),
    procurement_method: form.procurementMethod,
    procurement_type: form.procurementType,
    title: form.title.trim(),
    duration_days: Number(form.durationDays),
    estimated_budget: toBudgetOrNull(form.estimatedBudget),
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
    invited_recipients:
      form.rfqType === "tertutup"
        ? [...new Map(form.invitedRecipients.map((recipient) => [`${recipient.entity_type}:${recipient.entity_id}`, {
            entity_type: recipient.entity_type,
            entity_id: recipient.entity_id,
          }])).values()]
        : [],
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
      itemImages: (form.procurementType === "barang" || form.procurementType === "both")
        ? form.barangItems.flatMap((item, itemIndex) => item.imageFile ? [{ itemIndex, file: item.imageFile }] : [])
        : [],
      retainedAttachmentIds: [...form.retainedAttachmentIds],
    },
  };
}
