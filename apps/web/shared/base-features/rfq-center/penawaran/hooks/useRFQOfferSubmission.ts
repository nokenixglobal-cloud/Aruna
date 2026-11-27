"use client";

import { useCallback, useEffect, useState } from "react";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { RFQOfferDraft, RFQOfferPaymentAccount, RFQOfferRFQ, RFQOfferRecord } from "../types/rfq-offer.types";
import { loadRFQOfferContext, loadRFQOfferPaymentAccounts, loadRFQOfferProducts, loadRFQOfferSystemIdentity, saveRFQOffer, saveRFQOfferDraft } from "../services/rfq-offer.service";
import { calculateRFQOfferTax, calculateRFQOfferTotal, parseRFQOfferPrice, parseRFQOfferQuantity } from "../utils/rfq-offer.utils";
import { createRFQOfferPdf, loadRFQOfferLogoDataUrl, RFQ_OFFER_PDF_NAME } from "../utils/rfq-offer-pdf";
import type { CompanyUnit } from "@/app/dashboard/(company)/company-profile/unit-usaha/types/companyUnit.types";
import type { ProductItem, ProductUnit } from "@/shared/unit-features/products/products-master/types/product.types";

type ProductWithBaseUnit = ProductItem & {
  brand_name?: string | null;
  brand_id?: string | null;
  base_unit?: { id?: string; name?: string; symbol?: string | null } | null;
};

const emptyDraft: RFQOfferDraft = {
  itemPrices: {}, itemQuantities: {}, catalogProductIds: {}, catalogProductUnitIds: {}, activeGoodsItemIds: [], bidderCompanyUnitUuid: "",
  durationDays: "", validUntil: "", ppnRate: "", paymentAccountId: "", technicalSpecification: "", documents: [], retainedAttachmentIds: [],
};
const errorText = (error: any) => {
  const message = error?.response?.data?.message;
  return Array.isArray(message) ? message.join(" ") : message ?? error?.message ?? "Terjadi kesalahan. Coba lagi.";
};

function draftSignature(draft: RFQOfferDraft) {
  return JSON.stringify({
    ...draft,
    documents: draft.documents.map((file) => ({ name: file.name, size: file.size, type: file.type, lastModified: file.lastModified })),
  });
}

function productUnits(product?: ProductItem): ProductUnit[] {
  if (!product) return [];
  if (Array.isArray(product.units) && product.units.length) return product.units;
  const base = (product as ProductWithBaseUnit).base_unit;
  return base?.id ? [{ unit_id: base.id, name: base.name, symbol: base.symbol, price: product.price, is_base: true }] : [];
}

function validateRFQOfferDraft(rfq: RFQOfferRFQ | null, draft: RFQOfferDraft, mode: RFQMode) {
  const items = rfq?.items ?? [];
  if (!items.length) return "RFQ ini belum memiliki item yang dapat ditawarkan.";
  if (mode === "COMPANY" && !draft.bidderCompanyUnitUuid) return "Pilih Company Unit yang akan mengajukan penawaran.";
  const goods = items.filter((item) => item.item_type !== "jasa");
  if (draft.activeGoodsItemIds.length !== goods.length || goods.some((item) => !draft.activeGoodsItemIds.includes(String(item.id)))) {
    return "Tambahkan produk katalog untuk seluruh kebutuhan barang RFQ.";
  }
  if (goods.some((item) => !draft.catalogProductIds[String(item.id)] || !draft.catalogProductUnitIds[String(item.id)])) {
    return "Pilih produk dan satuan katalog untuk setiap kebutuhan barang.";
  }
  if (items.some((item) => parseRFQOfferQuantity(draft.itemQuantities[String(item.id)]) <= 0)) {
    return "Jumlah penawaran setiap item harus lebih besar dari nol.";
  }
  if (items.some((item) => parseRFQOfferPrice(draft.itemPrices[String(item.id)]) <= 0)) {
    return "Isi harga satuan yang valid untuk setiap kebutuhan barang dan jasa.";
  }

  const durationDays = Number(draft.durationDays.replace(/\D/g, ""));
  if (!Number.isInteger(durationDays) || durationDays < 1) return "Masukkan jangka waktu pemenuhan minimal 1 hari.";

  const taxEnabled = rfq?.tax_treatment === "include_tax" || rfq?.tax_treatment === "exclude_tax";
  const rawPPNRate = taxEnabled ? draft.ppnRate.trim().replace(",", ".") : "0";
  if (taxEnabled && !rawPPNRate) return "Isi persentase PPN. Masukkan 0 jika tidak dikenakan PPN.";
  const ppnRate = rawPPNRate ? Number(rawPPNRate) : 0;
  if (!Number.isFinite(ppnRate) || ppnRate < 0 || ppnRate > 100) return "Persentase PPN harus di antara 0% dan 100%.";

  const today = new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.validUntil) || draft.validUntil < today) return "Pilih masa berlaku penawaran hari ini atau setelahnya.";
  return "";
}

export function useRFQOfferSubmission(rfqId: string, mode: RFQMode, contextId: string, bidderName = mode === "COMPANY" ? "Company" : "Tenant", bidderLogoUrl?: string | null) {
  const [rfq, setRFQ] = useState<RFQOfferRFQ | null>(null);
  const [offer, setOffer] = useState<RFQOfferRecord | null>(null);
  const [systemIdentity, setSystemIdentity] = useState<any>(null);
  const [companyUnits, setCompanyUnits] = useState<CompanyUnit[]>([]);
  const [paymentAccounts, setPaymentAccounts] = useState<RFQOfferPaymentAccount[]>([]);
  const [paymentAccountsLoading, setPaymentAccountsLoading] = useState(false);
  const [paymentAccountsError, setPaymentAccountsError] = useState("");
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState("");
  const [draft, setDraft] = useState<RFQOfferDraft>(emptyDraft);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [savedDraftSignature, setSavedDraftSignature] = useState<string | null>(null);
  const [uploadRevision, setUploadRevision] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;
    loadRFQOfferSystemIdentity()
      .then((identity) => { if (!cancelled) setSystemIdentity(identity); })
      .catch(() => { if (!cancelled) setSystemIdentity(null); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!rfqId || !contextId) return () => { cancelled = true; };
    setLoading(true);
    setError("");
    setSavedDraftSignature(null);
    loadRFQOfferContext(rfqId, mode, contextId)
      .then(({ rfq: rfqData, offer: offerData, offerItems, draft: savedDraft, companyUnits: unitData }) => {
        if (cancelled) return;
        const normalizedRFQ = rfqData as RFQOfferRFQ;
        const goods = (normalizedRFQ.items ?? []).filter((item) => item.item_type !== "jasa");
        const savedGoods = offerItems.filter((item: any) => item.catalog_product_id && goods.some((rfqItem) => String(rfqItem.id) === String(item.rfq_item_id)));
        const activeGoodsItemIds = savedGoods.length
          ? savedGoods.map((item: any) => String(item.rfq_item_id))
          : goods.slice(0, 1).map((item) => String(item.id));
        setRFQ(normalizedRFQ);
        setCompanyUnits(unitData);
        setOffer(offerData ? { ...offerData, items: offerItems } as RFQOfferRecord : null);
        const initialDraft: RFQOfferDraft = offerData ? {
          itemPrices: Object.fromEntries(offerItems.map((item: any) => [String(item.rfq_item_id), String(Math.round(Number(item.unit_price) || 0))])),
          itemQuantities: Object.fromEntries((normalizedRFQ.items ?? []).map((item: any) => {
            const saved = offerItems.find((line: any) => String(line.rfq_item_id) === String(item.id));
            return [String(item.id), String(saved?.quantity ?? item.quantity ?? "")];
          })),
          catalogProductIds: Object.fromEntries(offerItems.filter((item: any) => item.catalog_product_id).map((item: any) => [String(item.rfq_item_id), String(item.catalog_product_id)])),
          catalogProductUnitIds: Object.fromEntries(offerItems.filter((item: any) => item.catalog_product_unit_id).map((item: any) => [String(item.rfq_item_id), String(item.catalog_product_unit_id)])),
          activeGoodsItemIds,
          bidderCompanyUnitUuid: String(offerData.bidder_company_unit_uuid ?? ""),
          durationDays: String(offerData.duration_days ?? ""),
          validUntil: String(offerData.valid_until ?? "").slice(0, 10),
          ppnRate: String(offerData.ppn_rate ?? ""),
          paymentAccountId: String(offerData.payment_account_id ?? ""),
          technicalSpecification: String(offerData.bidder_technical_specification ?? normalizedRFQ.technical_specification ?? ""),
          documents: [],
          retainedAttachmentIds: (offerData.attachments ?? [])
            .filter((attachment: any) => attachment.original_name !== RFQ_OFFER_PDF_NAME)
            .map((attachment: any) => String(attachment.id)),
        } : {
          ...emptyDraft,
          technicalSpecification: String(normalizedRFQ.technical_specification ?? ""),
          itemQuantities: Object.fromEntries((normalizedRFQ.items ?? []).map((item: any) => [String(item.id), String(item.quantity ?? "")])),
          activeGoodsItemIds,
        };
        const loadedDraft = savedDraft && typeof savedDraft === "object"
          ? { ...initialDraft, ...savedDraft, documents: [], retainedAttachmentIds: savedDraft.retainedAttachmentIds ?? initialDraft.retainedAttachmentIds }
          : initialDraft;
        setDraft(loadedDraft);
        setSavedDraftSignature(savedDraft ? draftSignature(loadedDraft) : null);
      })
      .catch((reason: any) => { if (!cancelled) setError(errorText(reason)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [rfqId, mode, contextId]);

  useEffect(() => {
    let cancelled = false;
    if (!rfqId || !contextId || (mode === "COMPANY" && !draft.bidderCompanyUnitUuid)) {
      setPaymentAccounts([]);
      setPaymentAccountsLoading(false);
      setPaymentAccountsError("");
      return () => { cancelled = true; };
    }
    setPaymentAccountsLoading(true);
    setPaymentAccountsError("");
    loadRFQOfferPaymentAccounts(rfqId, mode, draft.bidderCompanyUnitUuid)
      .then((accounts) => {
        if (cancelled) return;
        setPaymentAccounts(accounts);
        setDraft((current) => current.paymentAccountId && !accounts.some((account) => account.id === current.paymentAccountId)
          ? { ...current, paymentAccountId: "" }
          : current);
      })
      .catch((reason: any) => {
        if (!cancelled) {
          setPaymentAccounts([]);
          setPaymentAccountsError(errorText(reason));
        }
      })
      .finally(() => { if (!cancelled) setPaymentAccountsLoading(false); });
    return () => { cancelled = true; };
  }, [contextId, draft.bidderCompanyUnitUuid, mode, rfqId]);

  useEffect(() => {
    let cancelled = false;
    if (!contextId || (mode === "COMPANY" && !draft.bidderCompanyUnitUuid)) {
      setProducts([]);
      setProductsLoading(false);
      setProductsError("");
      return () => { cancelled = true; };
    }
    setProductsLoading(true);
    setProductsError("");
    loadRFQOfferProducts(mode, contextId, draft.bidderCompanyUnitUuid)
      .then((items) => { if (!cancelled) setProducts(items.filter((product) => product.is_active !== false)); })
      .catch((reason: any) => {
        if (!cancelled) {
          setProducts([]);
          setProductsError(errorText(reason));
        }
      })
      .finally(() => { if (!cancelled) setProductsLoading(false); });
    return () => { cancelled = true; };
  }, [contextId, mode, draft.bidderCompanyUnitUuid]);

  const setField = useCallback(<K extends keyof RFQOfferDraft>(key: K, value: RFQOfferDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setError("");
    setSuccess("");
  }, []);

  const setCompanyUnit = useCallback((unitUuid: string) => {
    setDraft((current) => {
      const goodsIds = new Set((rfq?.items ?? []).filter((item) => item.item_type !== "jasa").map((item) => String(item.id)));
      return {
        ...current,
        bidderCompanyUnitUuid: unitUuid,
        paymentAccountId: "",
        catalogProductIds: {},
        catalogProductUnitIds: {},
        itemPrices: Object.fromEntries(Object.entries(current.itemPrices).filter(([id]) => !goodsIds.has(id))),
      };
    });
    setError("");
    setSuccess("");
  }, [rfq]);

  const setItemPrice = useCallback((itemId: string, value: string) => {
    setDraft((current) => ({ ...current, itemPrices: { ...current.itemPrices, [itemId]: value } }));
    setError("");
    setSuccess("");
  }, []);

  const setItemQuantity = useCallback((itemId: string, value: string) => {
    setDraft((current) => ({ ...current, itemQuantities: { ...current.itemQuantities, [itemId]: value } }));
    setError("");
    setSuccess("");
  }, []);

  const setCatalogProduct = useCallback((rfqItemId: string, productId: string) => {
    const product = products.find((item) => item.id === productId);
    const units = productUnits(product);
    const requestedUnitName = String(rfq?.items?.find((item) => String(item.id) === rfqItemId)?.unit_name ?? "").trim().toLocaleLowerCase();
    const preferredUnit = units.find((unit) => [unit.symbol, unit.name].some((name) => String(name ?? "").trim().toLocaleLowerCase() === requestedUnitName))
      ?? units.find((unit) => unit.is_base)
      ?? units[0];
    const unitPrice = Number(preferredUnit?.price ?? product?.price ?? 0);
    setDraft((current) => ({
      ...current,
      catalogProductIds: { ...current.catalogProductIds, [rfqItemId]: productId },
      catalogProductUnitIds: { ...current.catalogProductUnitIds, [rfqItemId]: String(preferredUnit?.unit_id ?? "") },
      itemPrices: { ...current.itemPrices, [rfqItemId]: unitPrice > 0 ? String(Math.round(unitPrice)) : "" },
    }));
    setError("");
    setSuccess("");
  }, [products, rfq]);

  const setCatalogProductUnit = useCallback((rfqItemId: string, unitId: string) => {
    const product = products.find((item) => item.id === draft.catalogProductIds[rfqItemId]);
    const unit = productUnits(product).find((item) => String(item.unit_id) === unitId);
    const unitPrice = Number(unit?.price ?? 0);
    setDraft((current) => ({
      ...current,
      catalogProductUnitIds: { ...current.catalogProductUnitIds, [rfqItemId]: unitId },
      ...(unitPrice > 0 ? { itemPrices: { ...current.itemPrices, [rfqItemId]: String(Math.round(unitPrice)) } } : {}),
    }));
    setError("");
    setSuccess("");
  }, [draft.catalogProductIds, products]);

  const addNextGoodsItem = useCallback(() => {
    const nextItem = (rfq?.items ?? []).find((item) => item.item_type !== "jasa" && !draft.activeGoodsItemIds.includes(String(item.id)));
    if (nextItem) setDraft((current) => ({ ...current, activeGoodsItemIds: [...current.activeGoodsItemIds, String(nextItem.id)] }));
  }, [draft.activeGoodsItemIds, rfq]);

  const removeGoodsItem = useCallback((rfqItemId: string) => {
    setDraft((current) => {
      const keepItem = (id: string) => id !== rfqItemId;
      return {
        ...current,
        activeGoodsItemIds: current.activeGoodsItemIds.filter(keepItem),
        catalogProductIds: Object.fromEntries(Object.entries(current.catalogProductIds).filter(([id]) => keepItem(id))),
        catalogProductUnitIds: Object.fromEntries(Object.entries(current.catalogProductUnitIds).filter(([id]) => keepItem(id))),
        itemPrices: Object.fromEntries(Object.entries(current.itemPrices).filter(([id]) => keepItem(id))),
        itemQuantities: Object.fromEntries(Object.entries(current.itemQuantities).filter(([id]) => keepItem(id))),
      };
    });
    setError("");
    setSuccess("");
  }, []);

  const setDocuments = useCallback((documents: File[]) => {
    const safeDocuments = documents.filter((file) => file.name !== RFQ_OFFER_PDF_NAME);
    setDraft((current) => ({ ...current, documents: safeDocuments }));
    setError(safeDocuments.length === documents.length ? "" : `Nama ${RFQ_OFFER_PDF_NAME} disediakan untuk surat otomatis.`);
    setSuccess("");
  }, []);

  const removeExistingAttachment = useCallback((attachmentId: string) => {
    setDraft((current) => ({ ...current, retainedAttachmentIds: current.retainedAttachmentIds.filter((id) => id !== attachmentId) }));
    setError("");
    setSuccess("");
  }, []);

  const createOfferLetter = useCallback(async () => {
    if (!rfq) return null;
    const retainedNames = (offer?.attachments ?? [])
      .filter((attachment) => draft.retainedAttachmentIds.includes(attachment.id) && attachment.original_name !== RFQ_OFFER_PDF_NAME)
      .map((attachment) => attachment.original_name);
    const selectedUnit = companyUnits.find((unit) => unit.unit_uuid === draft.bidderCompanyUnitUuid);
    const [bidderLogoDataUrl, bidderUnitLogoDataUrl, systemLogoDataUrl] = await Promise.all([
      loadRFQOfferLogoDataUrl(bidderLogoUrl, mode === "COMPANY" ? "company-logo" : "tenants-logo"),
      mode === "COMPANY" ? loadRFQOfferLogoDataUrl(selectedUnit?.unit_logo, "unit-logo") : Promise.resolve(null),
      loadRFQOfferLogoDataUrl(systemIdentity?.logo_url, "system/branding"),
    ]);
    const productImageEntries = await Promise.all((rfq.items ?? []).map(async (item) => {
      const product = products.find((entry) => entry.id === draft.catalogProductIds[String(item.id)]);
      const image = product?.image_url
        ? await loadRFQOfferLogoDataUrl(product.image_url, "products-image")
        : null;
      return [String(item.id), image] as const;
    }));
    return createRFQOfferPdf({
      rfq,
      draft,
      products,
      bidderName,
      bidderUnitName: selectedUnit?.unit_name ?? undefined,
      bidderAddress: selectedUnit?.unit_address ?? undefined,
      bidderLogoDataUrl,
      bidderUnitLogoDataUrl,
      productImageDataUrls: Object.fromEntries(productImageEntries),
      systemLogoDataUrl,
      systemName: systemIdentity?.name,
      systemTagline: systemIdentity?.tagline,
      paymentAccount: paymentAccounts.find((account) => account.id === draft.paymentAccountId) ?? null,
      supportingFileNames: [...retainedNames, ...draft.documents.map((file) => file.name)],
    });
  }, [bidderLogoUrl, bidderName, companyUnits, draft, mode, offer, paymentAccounts, products, rfq, systemIdentity]);

  const saveDraft = useCallback(async () => {
    setError("");
    setSuccess("");
    setSavingDraft(true);
    try {
      await saveRFQOfferDraft(rfqId, mode, draft);
      setSavedDraftSignature(draftSignature(draft));
      setSuccess(draft.documents.length
        ? "Draft tersimpan. Pilih kembali dokumen pendukung saat melanjutkan."
        : "Draft penawaran berhasil disimpan.");
      return true;
    } catch (reason: any) {
      setError(errorText(reason));
      return false;
    } finally {
      setSavingDraft(false);
    }
  }, [draft, mode, rfqId]);

  const submit = useCallback(async () => {
    setError("");
    setSuccess("");
    const validationError = validateRFQOfferDraft(rfq, draft, mode);
    if (validationError) { setError(validationError); return false; }

    const durationDays = Number(draft.durationDays.replace(/\D/g, ""));
    const taxEnabled = rfq?.tax_treatment === "include_tax" || rfq?.tax_treatment === "exclude_tax";
    const ppnRate = taxEnabled ? Number(draft.ppnRate.replace(",", ".")) || 0 : 0;
    const rfqItems = rfq?.items ?? [];
    const items = rfqItems.map((item) => ({
      rfq_item_id: String(item.id),
      quantity: parseRFQOfferQuantity(draft.itemQuantities[String(item.id)]),
      unit_price: parseRFQOfferPrice(draft.itemPrices[String(item.id)]),
    }));
    setSaving(true);
    try {
      const result = await saveRFQOffer(rfqId, mode, {
        items,
        duration_days: durationDays,
        valid_until: draft.validUntil,
        ppn_rate: ppnRate,
        payment_account_id: draft.paymentAccountId || null,
        bidder_company_unit_uuid: mode === "COMPANY" ? draft.bidderCompanyUnitUuid : null,
        technical_specification: draft.technicalSpecification,
        catalogProductIds: draft.catalogProductIds,
        catalogProductUnitIds: draft.catalogProductUnitIds,
        draft,
      });
      const total = calculateRFQOfferTotal(rfqItems, draft.itemPrices, draft.itemQuantities);
      const savedAttachments = result?.offer?.attachments ?? [];
      setOffer({
        ...(result?.offer ?? {}),
        attachments: savedAttachments,
        ppn_rate: result?.offer?.ppn_rate ?? ppnRate,
        ppn_amount: result?.offer?.ppn_amount,
        grand_total: result?.offer?.grand_total,
        bidder_company_unit_uuid: result?.offer?.bidder_company_unit_uuid ?? (mode === "COMPANY" ? draft.bidderCompanyUnitUuid : null),
        bidder_company_unit_name: result?.offer?.bidder_company_unit_name ?? companyUnits.find((unit) => unit.unit_uuid === draft.bidderCompanyUnitUuid)?.unit_name,
        items: result?.items ?? rfqItems.map((rfqItem) => {
          const quoted = items.find((item) => item.rfq_item_id === String(rfqItem.id));
          const unitPrice = quoted?.unit_price ?? 0;
          const product = products.find((entry) => entry.id === draft.catalogProductIds[String(rfqItem.id)]) as ProductWithBaseUnit | undefined;
          return {
            rfq_item_id: String(rfqItem.id), item_name: String(rfqItem.name ?? ""), quantity: quoted?.quantity ?? rfqItem.quantity,
            unit_name: String(rfqItem.unit_name ?? ""), unit_price: unitPrice,
            line_total: Number(quoted?.quantity ?? rfqItem.quantity ?? 0) * unitPrice,
            catalog_product_id: product?.id ?? null, catalog_product_unit_id: draft.catalogProductUnitIds[String(rfqItem.id)] ?? null,
            catalog_product_name: product?.name ?? null, catalog_brand_name: product?.brand_name ?? null,
            catalog_product_image_url: product?.image_url ?? null,
          };
        }),
        offer_price: result?.offer?.offer_price ?? total,
        duration_days: durationDays,
        valid_until: draft.validUntil,
        message: String(result?.offer?.message ?? ""),
        status: result?.offer?.status ?? "SUBMITTED",
      });
      const submittedDraft: RFQOfferDraft = {
        ...draft,
        documents: [],
        retainedAttachmentIds: savedAttachments
          .filter((attachment: any) => attachment.original_name !== RFQ_OFFER_PDF_NAME)
          .map((attachment: any) => String(attachment.id)),
      };
      setDraft(submittedDraft);
      setSavedDraftSignature(draftSignature(submittedDraft));
      setUploadRevision((current) => current + 1);
      setSuccess("Penawaran berhasil dikirim dan tersimpan pada RFQ ini.");
      return true;
    } catch (reason: any) {
      setError(errorText(reason));
      return false;
    } finally {
      setSaving(false);
    }
  }, [companyUnits, createOfferLetter, draft, mode, products, rfq, rfqId]);

  const validationError = validateRFQOfferDraft(rfq, draft, mode);
  const canSubmit = Boolean(rfq && !validationError);
  const isDraftDirty = savedDraftSignature === null || draftSignature(draft) !== savedDraftSignature;
  const totalPrice = calculateRFQOfferTotal(rfq?.items ?? [], draft.itemPrices, draft.itemQuantities);
  const taxEnabled = rfq?.tax_treatment === "include_tax" || rfq?.tax_treatment === "exclude_tax";
  const { grandTotal } = calculateRFQOfferTax(totalPrice, taxEnabled ? Number(draft.ppnRate.replace(",", ".")) || 0 : 0, rfq?.tax_treatment === "include_tax");
  return {
    rfq, offer, draft, companyUnits, paymentAccounts, paymentAccountsLoading, paymentAccountsError, products, productsLoading, productsError, totalPrice, grandTotal, canSubmit,
    loading, saving, savingDraft, isDraftDirty, error, success, uploadRevision, setField, setCompanyUnit, setItemPrice, setCatalogProduct, setCatalogProductUnit, createOfferLetter, saveDraft,
    addNextGoodsItem, removeGoodsItem, setItemQuantity, setDocuments, removeExistingAttachment, submit,
  };
}
