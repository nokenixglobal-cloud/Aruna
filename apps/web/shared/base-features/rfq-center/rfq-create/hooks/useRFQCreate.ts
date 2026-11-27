"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createRFQDraft, getMyRFQDraft, getRFQCatalogProducts, getRFQCreateReferences, getRFQLocationDefaults, updateRFQDraft } from "../services/rfq.service";
import { buildRFQDraftSubmission, generateRFQInternalReference, validateRFQCreateForm } from "../utils/rfq.utils";
import type {
  ProcurementMethod,
  ProcurementType,
  RFQAttachmentsDraft,
  RFQBarangItemDraft,
  RFQCreateFormState,
  RFQJasaItemDraft,
  RFQInvitee,
  RFQLocationDraft,
  RFQMode,
  RFQOfferTermsDraft,
  RFQType,
  RFQExistingAttachment,
} from "../types/rfq.types";
import type { ProductItem } from "@/shared/unit-features/products/products-master/types/product.types";

const initialLocation: RFQLocationDraft = {
  provinceId: "",
  cityId: "",
  districtId: "",
  villageId: "",
  addressLine: "",
  postalCode: "",
  coordinates: null,
};

const initialOfferTerms: RFQOfferTermsDraft = {
  submissionDeadline: "",
  taxTreatment: "no_tax",
  paymentMode: "CASH",
  downPaymentPercent: "",
  installmentPercentages: ["", "", ""],
};

const initialAttachments: RFQAttachmentsDraft = { images: [], documents: [] };

export function useRFQCreate(mode: RFQMode, contextId: string, draftId?: string) {
  const [rfqType, setRfqType] = useState<RFQType | null>(null);
  const [requestingScope, setRequestingScope] = useState<"COMPANY" | "UNIT">("COMPANY");
  const [requestingUnitUuid, setRequestingUnitUuid] = useState("");
  const [catalogProducts, setCatalogProducts] = useState<ProductItem[]>([]);
  const [catalogProductsLoading, setCatalogProductsLoading] = useState(false);
  const [catalogProductsError, setCatalogProductsError] = useState("");
  const [internalReference, setInternalReference] = useState("");
  const [procurementMethod, setProcurementMethod] = useState<ProcurementMethod>("nego");
  const [procurementType, setProcurementType] = useState<ProcurementType>("barang");
  const [title, setTitle] = useState("");
  const [durationDays, setDurationDays] = useState("");
  const [estimatedBudget, setEstimatedBudget] = useState("");
  const [scope, setScope] = useState("");
  const [barangItems, setBarangItems] = useState<RFQBarangItemDraft[]>([
    { id: 1, name: "", brandId: "", brandName: "", quantity: "", unitId: "", unitName: "", imageFile: null },
  ]);
  const [technicalSpecification, setTechnicalSpecification] = useState("");
  const [jasaItems, setJasaItems] = useState<RFQJasaItemDraft[]>([
    { id: 1, name: "", quantity: "", unitId: "", unitName: "", estimatedPrice: "" },
  ]);
  const [location, setLocation] = useState<RFQLocationDraft>(initialLocation);
  const [offerTerms, setOfferTerms] = useState<RFQOfferTermsDraft>(initialOfferTerms);
  const [attachments, setAttachments] = useState<RFQAttachmentsDraft>(initialAttachments);
  const [retainedAttachmentIds, setRetainedAttachmentIds] = useState<string[]>([]);
  const [existingAttachments, setExistingAttachments] = useState<RFQExistingAttachment[]>([]);
  const [draftLoading, setDraftLoading] = useState(Boolean(draftId));
  const [draftLoadError, setDraftLoadError] = useState("");
  const [invitedRecipients, setInvitedRecipients] = useState<RFQInvitee[]>([]);
  const [references, setReferences] = useState<Awaited<ReturnType<typeof getRFQCreateReferences>>>(
    { brands: [], productUnits: [], companyUnits: [] },
  );
  const [referencesLoading, setReferencesLoading] = useState(true);
  const [referencesError, setReferencesError] = useState("");
  const [savingDraft, setSavingDraft] = useState(false);
  const [saveError, setSaveError] = useState("");
  const useProductCatalog = mode === "TENANT" || requestingScope === "UNIT";
  const catalogScopeKey = mode === "TENANT"
    ? `TENANT:${contextId}`
    : requestingScope === "UNIT"
      ? `UNIT:${requestingUnitUuid}`
      : `COMPANY:${contextId}`;
  const previousCatalogScope = useRef(catalogScopeKey);

  useEffect(() => {
    if (!draftId) {
      setDraftLoading(false);
      return;
    }
    let cancelled = false;
    setDraftLoading(true);
    setDraftLoadError("");
    getMyRFQDraft(mode, draftId).then((raw) => {
      if (cancelled) return;
      const rfq = (raw?.rfq && typeof raw.rfq === "object" ? raw.rfq : raw) as Record<string, any>;
      if (String(rfq.status ?? "").toUpperCase() !== "DRAFT") {
        throw new Error("RFQ ini sudah dipublikasikan sehingga tidak dapat diedit sebagai draft.");
      }
      const items = Array.isArray(rfq.items) ? rfq.items as Array<Record<string, any>> : [];
      const attachmentsList = Array.isArray(rfq.attachments) ? rfq.attachments as RFQExistingAttachment[] : [];
      const paymentSchemeRaw = rfq.payment_scheme;
      const paymentScheme = typeof paymentSchemeRaw === "string"
        ? (() => { try { return JSON.parse(paymentSchemeRaw); } catch { return null; } })()
        : paymentSchemeRaw;
      const deadline = String(rfq.submission_deadline ?? "").slice(0, 10);
      const requestingUnit = String(rfq.requesting_unit_uuid ?? "");
      setRfqType(String(rfq.rfq_type ?? "terbuka").toLowerCase() as RFQType);
      setRequestingScope(mode === "COMPANY" && requestingUnit ? "UNIT" : "COMPANY");
      setRequestingUnitUuid(requestingUnit);
      previousCatalogScope.current = mode === "TENANT" ? `TENANT:${contextId}` : requestingUnit ? `UNIT:${requestingUnit}` : `COMPANY:${contextId}`;
      setInternalReference(String(rfq.internal_reference ?? ""));
      setProcurementMethod(String(rfq.procurement_method ?? "nego").toLowerCase() as ProcurementMethod);
      setProcurementType(String(rfq.procurement_type ?? "barang").toLowerCase() as ProcurementType);
      setTitle(String(rfq.title ?? ""));
      setDurationDays(String(rfq.duration_days ?? ""));
      const budget = rfq.estimated_budget == null ? Number.NaN : Number(rfq.estimated_budget);
      setEstimatedBudget(Number.isFinite(budget) ? String(Math.round(budget)) : "");
      setScope(String(rfq.scope ?? ""));
      setTechnicalSpecification(String(rfq.technical_specification ?? ""));
      const barang = items.filter((item) => item.item_type === "barang");
      const jasa = items.filter((item) => item.item_type === "jasa");
      setBarangItems(barang.length ? barang.map((item, index) => {
        const photo = attachmentsList.find((attachment) => attachment.rfq_item_id === item.id && attachment.file_kind === "image");
        return {
          id: index + 1,
          rfqItemId: String(item.id),
          existingImageAttachmentId: photo?.id,
          existingImageUrl: photo?.file_url ?? undefined,
          name: String(item.name ?? ""),
          brandId: String(item.brand_id ?? ""),
          brandName: String(item.brand_name ?? ""),
          catalogProductId: item.source_product_id ? String(item.source_product_id) : undefined,
          catalogImageUrl: item.product_image_url ? String(item.product_image_url) : undefined,
          quantity: String(item.quantity ?? ""),
          unitId: String(item.product_unit_id ?? ""),
          unitName: String(item.unit_name ?? ""),
          imageFile: null,
        };
      }) : [{ id: 1, name: "", brandId: "", brandName: "", quantity: "", unitId: "", unitName: "", imageFile: null }]);
      setJasaItems(jasa.length ? jasa.map((item, index) => ({
        id: index + 1,
        rfqItemId: String(item.id),
        name: String(item.name ?? ""),
        quantity: String(item.quantity ?? ""),
        unitId: String(item.product_unit_id ?? ""),
        unitName: String(item.unit_name ?? ""),
        estimatedPrice: item.estimated_price == null ? "" : String(item.estimated_price),
      })) : [{ id: 1, name: "", quantity: "", unitId: "", unitName: "", estimatedPrice: "" }]);
      setLocation({
        provinceId: String(rfq.province_id ?? ""), cityId: String(rfq.city_id ?? ""),
        districtId: String(rfq.district_id ?? ""), villageId: String(rfq.village_id ?? ""),
        addressLine: String(rfq.address_line ?? ""), postalCode: String(rfq.postal_code ?? ""),
        coordinates: rfq.latitude != null && rfq.longitude != null ? { lat: Number(rfq.latitude), lng: Number(rfq.longitude) } : null,
      });
      setOfferTerms({
        submissionDeadline: deadline,
        taxTreatment: String(rfq.tax_treatment ?? "no_tax") as RFQOfferTermsDraft["taxTreatment"],
        paymentMode: paymentScheme?.mode === "INSTALLMENT" ? "INSTALLMENT" : "CASH",
        downPaymentPercent: paymentScheme?.mode === "INSTALLMENT" ? String(paymentScheme.down_payment_percent ?? "") : "",
        installmentPercentages: paymentScheme?.mode === "INSTALLMENT"
          ? (paymentScheme.installment_percentages ?? [0, 0, 0]).map((value: unknown) => String(value ?? "")) as [string, string, string]
          : ["", "", ""],
      });
      setInvitedRecipients(Array.isArray(rfq.invited_recipients) ? rfq.invited_recipients.map((recipient: Record<string, any>) => ({
        entity_type: recipient.entity_type,
        entity_id: String(recipient.entity_id),
        name: String(recipient.name ?? ""),
        account_id: recipient.account_id,
        company_name: recipient.company_name,
        province_name: String(recipient.province_name ?? ""),
        kabupaten_name: String(recipient.kabupaten_name ?? ""),
      })) : []);
      setExistingAttachments(attachmentsList);
      setRetainedAttachmentIds(attachmentsList.map((attachment) => String(attachment.id)));
    }).catch((error: unknown) => {
      const responseMessage = (error as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      const message = Array.isArray(responseMessage) ? responseMessage.join(" ") : responseMessage;
      if (!cancelled) setDraftLoadError(message || (error instanceof Error ? error.message : "Draft RFQ gagal dimuat."));
    }).finally(() => { if (!cancelled) setDraftLoading(false); });
    return () => { cancelled = true; };
  }, [mode, contextId, draftId]);

  useEffect(() => {
    if (previousCatalogScope.current === catalogScopeKey) return;
    previousCatalogScope.current = catalogScopeKey;
    setBarangItems((current) => current.map((item) => item.catalogProductId ? {
      ...item,
      name: "",
      brandId: "",
      brandName: "",
      catalogProductId: undefined,
      catalogImageUrl: undefined,
      unitId: "",
      unitName: "",
      imageFile: null,
    } : item));
  }, [catalogScopeKey]);

  useEffect(() => {
    let cancelled = false;
    if (mode === "COMPANY" && (requestingScope !== "UNIT" || !requestingUnitUuid.trim())) {
      setCatalogProducts([]);
      setCatalogProductsLoading(false);
      setCatalogProductsError("");
      return () => { cancelled = true; };
    }

    setCatalogProductsLoading(true);
    setCatalogProductsError("");
    getRFQCatalogProducts(mode, contextId, mode === "COMPANY" ? requestingUnitUuid : undefined)
      .then((products) => { if (!cancelled) setCatalogProducts(products); })
      .catch((error: unknown) => {
        if (!cancelled) {
          setCatalogProducts([]);
          setCatalogProductsError(error instanceof Error ? error.message : "Katalog produk gagal dimuat.");
        }
      })
      .finally(() => { if (!cancelled) setCatalogProductsLoading(false); });
    return () => { cancelled = true; };
  }, [mode, contextId, requestingScope, requestingUnitUuid]);

  useEffect(() => {
    setInternalReference((current) => current || generateRFQInternalReference());
  }, []);

  useEffect(() => {
    let cancelled = false;
    setReferences({ brands: [], productUnits: [], companyUnits: [] });

    if (!contextId.trim()) {
      setReferencesLoading(false);
      setReferencesError(`Konteks ${mode === "TENANT" ? "tenant" : "company"} tidak ditemukan.`);
      return () => { cancelled = true; };
    }

    setReferencesLoading(true);
    setReferencesError("");
    getRFQCreateReferences(mode, contextId)
      .then((data) => {
        if (!cancelled) setReferences(data);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setReferencesError(error instanceof Error ? error.message : "Data merek atau satuan gagal dimuat.");
      })
      .finally(() => {
        if (!cancelled) setReferencesLoading(false);
      });

    return () => { cancelled = true; };
  }, [mode, contextId]);

  useEffect(() => {
    let cancelled = false;
    if (!contextId.trim()) return () => { cancelled = true; };

    getRFQLocationDefaults(mode, contextId)
      .then((defaults) => {
        if (cancelled) return;
        setLocation((current) => {
          const hasUserInput = Boolean(
            current.provinceId || current.cityId || current.districtId || current.villageId
            || current.addressLine || current.postalCode || current.coordinates,
          );
          return hasUserInput ? current : { ...initialLocation, ...defaults };
        });
      })
      .catch(() => {
        // Data identitas tidak wajib tersedia; lokasi tetap bisa diisi manual.
      });

    return () => { cancelled = true; };
  }, [mode, contextId]);

  const formState: RFQCreateFormState = useMemo(() => ({
    rfqType,
    requestingScope,
    requestingUnitUuid,
    useProductCatalog,
    retainedAttachmentIds,
    internalReference,
    procurementMethod,
    procurementType,
    title,
    durationDays,
    estimatedBudget,
    scope,
    barangItems,
    technicalSpecification,
    jasaItems,
    location,
    offerTerms,
    invitedRecipients,
    attachments,
  }), [
    rfqType, requestingScope, requestingUnitUuid, useProductCatalog, retainedAttachmentIds, internalReference, procurementMethod, procurementType, title,
    durationDays, estimatedBudget, scope, barangItems, technicalSpecification,
    jasaItems, location, offerTerms, invitedRecipients, attachments,
  ]);

  const validationErrors = useMemo(() => validateRFQCreateForm(formState), [formState]);
  const draftSubmission = useMemo(() => buildRFQDraftSubmission(formState), [formState]);

  const saveDraft = async () => {
    if (!draftSubmission) throw new Error("Lengkapi data RFQ sebelum menyimpan draft.");
    setSavingDraft(true);
    setSaveError("");
    try {
      return draftId
        ? await updateRFQDraft(mode, draftId, draftSubmission)
        : await createRFQDraft(mode, draftSubmission);
    } catch (error: unknown) {
      const responseMessage = (error as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      const message = Array.isArray(responseMessage)
        ? responseMessage.join(" ")
        : responseMessage || (error instanceof Error ? error.message : "Draft RFQ gagal disimpan.");
      setSaveError(message);
      throw error;
    } finally {
      setSavingDraft(false);
    }
  };

  return {
    rfqType,
    setRfqType,
    requestingScope,
    setRequestingScope,
    requestingUnitUuid,
    setRequestingUnitUuid,
    catalogProducts,
    catalogProductsLoading,
    catalogProductsError,
    useProductCatalog,
    internalReference,
    setInternalReference,
    procurementMethod,
    setProcurementMethod,
    procurementType,
    setProcurementType,
    title,
    setTitle,
    durationDays,
    setDurationDays,
    estimatedBudget,
    setEstimatedBudget,
    scope,
    setScope,
    barangItems,
    setBarangItems,
    technicalSpecification,
    setTechnicalSpecification,
    jasaItems,
    setJasaItems,
    location,
    setLocation,
    offerTerms,
    setOfferTerms,
    attachments,
    setAttachments,
    existingAttachments,
    removeExistingAttachment: (id: string) => {
      setExistingAttachments((current) => current.filter((attachment) => attachment.id !== id));
      setRetainedAttachmentIds((current) => current.filter((attachmentId) => attachmentId !== id));
    },
    draftLoading,
    draftLoadError,
    invitedRecipients,
    setInvitedRecipients,
    references,
    referencesLoading,
    referencesError,
    formState,
    validationErrors,
    draftSubmission,
    savingDraft,
    saveError,
    saveDraft,
  };
}
