import { fetchCompanyUnits } from "@/app/dashboard/(company)/company-profile/unit-usaha/services/companyUnit.service";
import { getUnitBrands, getTenantBrands } from "@/shared/unit-features/brands/services/brands.service";
import type { Brand } from "@/shared/unit-features/brands/types/Brands.types";
import { getUnitProductUnits, getTenantProductUnits } from "@/shared/unit-features/product-units/services/productUnits.service";
import type { ProductUnit } from "@/shared/unit-features/product-units/types/ProductUnits.types";
import { getSuppliers } from "@/shared/base-features/supplier/services/supplier.service";
import type { Supplier } from "@/shared/base-features/supplier/types/supplier.types";
import axios from "@/lib/axios";
import type {
  RFQCreateReferences,
  RFQDraftSubmission,
  RFQInviteeType,
  RFQLocationDraft,
  RFQMode,
  RFQSelectOption,
} from "../types/rfq.types";
import { fetchCompanyIdentity } from "@/app/dashboard/(company)/company-profile/identitas/services/companyIdentity.service";
import { getTenantIdentity } from "@/app/dashboard/[contextUuid]/pengaturan/identitas-tenant/services/tenantIdentityService";
import { fetchProducts } from "@/shared/unit-features/products/products-master/services/products.service";
import type { ProductItem } from "@/shared/unit-features/products/products-master/types/product.types";

export async function createRFQDraft(mode: RFQMode, submission: RFQDraftSubmission) {
  const formData = new FormData();
  formData.append("payload", JSON.stringify({
    ...submission.payload,
    item_image_indexes: submission.attachments.itemImages.map(({ itemIndex }) => itemIndex),
  }));
  submission.attachments.images.forEach((file) => formData.append("images", file));
  submission.attachments.documents.forEach((file) => formData.append("documents", file));
  submission.attachments.itemImages.forEach(({ file }) => formData.append("itemImages", file));
  const { data } = await axios.post(`/marketplace/rfqs/${mode.toLowerCase()}/drafts`, formData);
  return data;
}

export async function updateRFQDraft(mode: RFQMode, rfqId: string, submission: RFQDraftSubmission) {
  const formData = new FormData();
  formData.append("payload", JSON.stringify({
    ...submission.payload,
    item_image_indexes: submission.attachments.itemImages.map(({ itemIndex }) => itemIndex),
    retained_attachment_ids: submission.attachments.retainedAttachmentIds,
  }));
  submission.attachments.images.forEach((file) => formData.append("images", file));
  submission.attachments.documents.forEach((file) => formData.append("documents", file));
  submission.attachments.itemImages.forEach(({ file }) => formData.append("itemImages", file));
  const { data } = await axios.put(`/marketplace/rfqs/${mode.toLowerCase()}/drafts/${encodeURIComponent(rfqId)}`, formData);
  return data;
}

export async function getMyRFQDraft(mode: RFQMode, rfqId: string) {
  const { data } = await axios.get(`/marketplace/rfqs/${mode.toLowerCase()}/mine/${encodeURIComponent(rfqId)}`);
  return data as Record<string, any>;
}

export async function listRFQs(mode: RFQMode, params: Record<string, string> = {}) {
  const { data } = await axios.get(`/marketplace/rfqs/${mode.toLowerCase()}/mine`, { params });
  return data as { items: Array<Record<string, any>>; pagination: { page: number; limit: number; total: number; totalPages: number } };
}

export async function publishRFQ(mode: RFQMode, rfqId: string) {
  const { data } = await axios.post(`/marketplace/rfqs/${mode.toLowerCase()}/${encodeURIComponent(rfqId)}/publish`);
  return data;
}

export async function getMyRFQOffer(rfqId: string, mode: "COMPANY" | "TENANT") {
  const { data } = await axios.get(`/marketplace/rfqs/public/${encodeURIComponent(rfqId)}/my-offer`, {
    params: { mode: mode.toLowerCase() },
  });
  return data as { rfq?: Record<string, any>; offer: Record<string, any> | null; items: Array<Record<string, any>>; draft?: Record<string, any> | null };
}

export async function submitRFQOffer(rfqId: string, payload: {
  mode: "COMPANY" | "TENANT";
  bidder_company_unit_uuid?: string | null;
  offer_price?: number;
  items?: Array<{ rfq_item_id: string; quantity: number; unit_price: number; catalog_product_id?: string | null; catalog_product_unit_id?: string | null }>;
  duration_days: number;
  valid_until: string;
  ppn_rate: number;
  payment_account_id?: string | null;
  technical_specification?: string;
  message: string;
  documents: File[];
  itemImages: Array<{ rfq_item_id: string; file: File }>;
  retained_attachment_ids: string[];
}) {
  const formData = new FormData();
  formData.append("payload", JSON.stringify({
    mode: payload.mode.toLowerCase(),
    bidder_company_unit_uuid: payload.bidder_company_unit_uuid ?? null,
    offer_price: payload.offer_price,
    items: payload.items,
    duration_days: payload.duration_days,
    valid_until: payload.valid_until,
    ppn_rate: payload.ppn_rate,
    payment_account_id: payload.payment_account_id ?? null,
    technical_specification: payload.technical_specification ?? "",
    message: payload.message,
    retained_attachment_ids: payload.retained_attachment_ids,
    item_image_indexes: payload.itemImages.map(({ rfq_item_id }) => rfq_item_id),
  }));
  payload.documents.forEach((file) => formData.append("documents", file));
  payload.itemImages.forEach(({ file }) => formData.append("itemImages", file));
  const { data } = await axios.post(`/marketplace/rfqs/public/${encodeURIComponent(rfqId)}/offers`, formData);
  return data;
}

type OwnedRecord = { id: string; name: string; ownerName: string };

function uniqueRecords<T extends { id: string }>(records: T[]): T[] {
  const byId = new Map<string, T>();
  for (const record of records) {
    if (record.id && !byId.has(record.id)) byId.set(record.id, record);
  }
  return [...byId.values()];
}

function toOptions(records: OwnedRecord[]): RFQSelectOption[] {
  const normalized = uniqueRecords(records.filter((record) => record.name.trim()));
  const counts = new Map<string, number>();
  for (const record of normalized) {
    const key = record.name.trim().toLocaleLowerCase("id-ID");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return normalized
    .map((record) => {
      const name = record.name.trim();
      const duplicate = (counts.get(name.toLocaleLowerCase("id-ID")) ?? 0) > 1;
      return {
        value: record.id,
        name,
        label: duplicate ? `${name} · ${record.ownerName}` : name,
      };
    })
    .sort((a, b) => a.label.localeCompare(b.label, "id-ID"));
}

function mapTenantBrands(brands: Brand[]): OwnedRecord[] {
  return brands
    .filter((brand) => brand.id && brand.name?.trim() && brand.is_active !== false)
    .map((brand) => ({ id: brand.id, name: brand.name, ownerName: "Tenant" }));
}

function mapTenantProductUnits(units: ProductUnit[]): OwnedRecord[] {
  return units
    .filter((unit) => unit.id && unit.name?.trim() && unit.is_active !== false)
    .map((unit) => ({
      id: unit.id,
      name: unit.symbol ? `${unit.name} (${unit.symbol})` : unit.name,
      ownerName: "Tenant",
    }));
}

async function loadTenantReferences(tenantId: string): Promise<RFQCreateReferences> {
  const [brands, productUnits] = await Promise.all([
    getTenantBrands(tenantId),
    getTenantProductUnits(tenantId),
  ]);

  return {
    brands: toOptions(mapTenantBrands(brands)),
    productUnits: toOptions(mapTenantProductUnits(productUnits)),
    companyUnits: [],
  };
}

async function loadCompanyReferences(companyId: string): Promise<RFQCreateReferences> {
  if (!companyId.trim()) throw new Error("Konteks company tidak ditemukan.");

  const [units] = await Promise.all([
    fetchCompanyUnits(),
  ]);
  const companyUnits = units.filter((unit) => unit.is_active !== false && unit.unit_uuid?.trim());
  const companyUnitOptions = toOptions(companyUnits.map((unit) => ({
    id: unit.unit_uuid!.trim(),
    name: unit.unit_name?.trim() || "Unit usaha",
    ownerName: "Unit Usaha",
  })));

  const perUnit = await Promise.all(companyUnits.map(async (unit) => {
    const unitUuid = unit.unit_uuid?.trim();
    if (!unitUuid) return { brands: [], productUnits: [] };
    const [brands, productUnits] = await Promise.all([
      getUnitBrands(unitUuid),
      getUnitProductUnits(unitUuid),
    ]);
    const ownerName = unit.unit_name?.trim() || "Unit usaha";
    return {
      brands: brands
        .filter((brand) => brand.id && brand.name?.trim() && brand.is_active !== false)
        .map((brand) => ({ id: brand.id, name: brand.name, ownerName })),
      productUnits: productUnits
        .filter((productUnit) => productUnit.id && productUnit.name?.trim() && productUnit.is_active !== false)
        .map((productUnit) => ({
          id: productUnit.id,
          name: productUnit.symbol ? `${productUnit.name} (${productUnit.symbol})` : productUnit.name,
          ownerName,
        })),
    };
  }));

  // Company master lists aggregate records from that company's active units only.
  // The authenticated company endpoint is authoritative for ownership.
  return {
    brands: toOptions(perUnit.flatMap((unit) => unit.brands)),
    productUnits: toOptions(perUnit.flatMap((unit) => unit.productUnits)),
    companyUnits: companyUnitOptions,
  };
}

export async function getRFQCreateReferences(
  mode: RFQMode,
  contextId: string,
): Promise<RFQCreateReferences> {
  const normalizedId = contextId.trim();
  if (!normalizedId) throw new Error(`Konteks ${mode === "TENANT" ? "tenant" : "company"} tidak ditemukan.`);

  return mode === "TENANT"
    ? loadTenantReferences(normalizedId)
    : loadCompanyReferences(normalizedId);
}

export async function getRFQCatalogProducts(
  mode: RFQMode,
  contextId: string,
  unitUuid?: string,
): Promise<ProductItem[]> {
  if (mode === "TENANT") {
    return (await fetchProducts("/api/products", "TENANT", contextId))
      .filter((product) => product.is_active !== false);
  }
  if (!unitUuid?.trim()) return [];
  return (await fetchProducts("/api/products", "UNIT", undefined, unitUuid.trim()))
    .filter((product) => product.is_active !== false);
}

export async function getRFQLocationDefaults(mode: RFQMode, contextId: string): Promise<Partial<RFQLocationDraft>> {
  const identity = mode === "TENANT"
    ? await getTenantIdentity(contextId)
    : await fetchCompanyIdentity();
  let postalCode = String(identity?.shipping_postal_code ?? identity?.postal_code ?? "");
  if (mode === "COMPANY" && !postalCode) {
    // Company profile itself has no postal-code field; use its matching owned unit when unambiguous.
    try {
      const units = (await fetchCompanyUnits()).filter((unit) => unit.is_active !== false && unit.shipping_postal_code?.trim());
      const matchingRegion = units.filter((unit) =>
        (!identity?.provinsi_id || String(unit.provinsi_id ?? "") === String(identity.provinsi_id))
        && (!identity?.kabupaten_id || String(unit.kabupaten_id ?? "") === String(identity.kabupaten_id)),
      );
      const candidates = matchingRegion.length ? matchingRegion : units.length === 1 ? units : [];
      const postalCodes = [...new Set(candidates.map((unit) => String(unit.shipping_postal_code).trim()))];
      if (postalCodes.length === 1) postalCode = postalCodes[0];
    } catch {
      // Keep company identity data usable if its unit list is unavailable.
    }
  }
  const latitude = Number(identity?.shipping_latitude ?? identity?.latitude);
  const longitude = Number(identity?.shipping_longitude ?? identity?.longitude);

  return {
    provinceId: String(identity?.provinsi_id ?? ""),
    cityId: String(identity?.kabupaten_id ?? ""),
    districtId: String(identity?.kecamatan_id ?? ""),
    villageId: String(identity?.desa_id ?? ""),
    addressLine: String(identity?.alamat_detail ?? identity?.company_address ?? identity?.alamat ?? ""),
    postalCode,
    coordinates: Number.isFinite(latitude) && Number.isFinite(longitude) && (latitude !== 0 || longitude !== 0)
      ? { lat: latitude, lng: longitude }
      : null,
  };
}

export async function validateRFQInvitee(
  mode: RFQMode,
  input: {
    province_id: string;
    city_id: string;
    name: string;
  },
) {
  const { data } = await axios.post(
    `/marketplace/rfqs/${mode.toLowerCase()}/invitees/validate`,
    input,
  );
  return data as {
    status: "valid" | "not_found" | "ambiguous" | "self";
    recipient?: {
      entity_type: RFQInviteeType;
      entity_id: string;
      account_id?: string;
      company_name?: string | null;
      name: string;
      province_name: string;
      kabupaten_name: string;
    };
  };
}
