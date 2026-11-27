//==============================================================================================
// apps/web/shared/unit-features/products/product-preview/services/productPreview.service.ts
//==============================================================================================

export type ProductPreviewMode =
  | "TENANT"
  | "UNIT";

export type FetchProductPreviewParams = {
  apiEndpoint: string;
  productId: string;

  mode: ProductPreviewMode;

  tenantId?: string;
  unitUuid?: string;
};

export async function fetchProductPreview({
  apiEndpoint,
  productId,
  mode,
  tenantId,
  unitUuid,
}: FetchProductPreviewParams) {
  const params = new URLSearchParams();

  if (mode === "TENANT" && tenantId) {
    params.set("tenant_id", tenantId);
  }

  if (mode === "UNIT" && unitUuid) {
    params.set("unit_uuid", unitUuid);
  }

  const query = params.toString();

  const url =
    `${apiEndpoint}/${encodeURIComponent(productId)}` +
    (query ? `?${query}` : "");

  console.log("FETCH PRODUCT PREVIEW:", {
    mode,
    tenantId,
    unitUuid,
    productId,
    url,
  });

  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  let result: any = null;

  try {
    result = await response.json();
  } catch {
    result = null;
  }

  console.log("PRODUCT PREVIEW RESPONSE:", {
    status: response.status,
    result,
  });

  if (!response.ok) {
    throw new Error(
      result?.message ??
        result?.error ??
        `Gagal mengambil detail produk (${response.status}).`,
    );
  }

  return result;
}

