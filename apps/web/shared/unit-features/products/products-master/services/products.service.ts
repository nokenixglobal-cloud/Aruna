//==================================================
// apps/web/shared/unit-features/products/ProductsMaster/services/products.service.ts
//==================================================

import type { ProductItem } from "../types/product.types";

/* ==================================================
 * API BASE
 * ================================================== */

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000"
).replace(/\/api\/?$/, "");

/* ==================================================
 * IMAGE URL
 * ================================================== */

function buildImageUrl(
  value?: string | null
): string | undefined {
  if (!value) {
    return undefined;
  }

  const image = String(value).trim();

  if (!image) {
    return undefined;
  }

  /*
   * Data URL / absolute URL
   */
  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:")
  ) {
    return image;
  }

  /*
   * Protocol-relative URL
   */
  if (image.startsWith("//")) {
    return `http:${image}`;
  }

  /*
   * Relative URL dari backend.
   *
   * Contoh:
   * /uploads/products-image/product.jpg
   */
  const normalizedPath = image.startsWith("/")
    ? image
    : `/${image}`;

  return `${API_BASE}${normalizedPath}`;
}

/* ==================================================
 * EXTRACT IMAGE
 * ================================================== */

function getProductImage(
  product: any
): string | undefined {
  /*
   * Prioritas utama
   */
  const directImage =
    product?.image_url ??
    product?.imageUrl ??
    product?.image ??
    product?.thumbnail_url ??
    product?.thumbnailUrl;

  const directUrl =
    buildImageUrl(directImage);

  if (directUrl) {
    return directUrl;
  }

  /*
   * Gallery
   */
  if (
    Array.isArray(product?.gallery)
  ) {
    for (const item of product.gallery) {
      const galleryImage =
        typeof item === "string"
          ? item
          : item?.url ??
            item?.image_url ??
            item?.imageUrl;

      const galleryUrl =
        buildImageUrl(galleryImage);

      if (galleryUrl) {
        return galleryUrl;
      }
    }
  }

  /*
   * Images array
   */
  if (
    Array.isArray(product?.images)
  ) {
    for (const item of product.images) {
      const image =
        typeof item === "string"
          ? item
          : item?.url ??
            item?.image_url ??
            item?.imageUrl;

      const imageUrl =
        buildImageUrl(image);

      if (imageUrl) {
        return imageUrl;
      }
    }
  }

  return undefined;
}

/* ==================================================
 * NORMALIZE PRODUCT
 * ================================================== */

function normalizeProduct(
  product: any
): ProductItem {
  const imageUrl =
    getProductImage(product);

  return {
    ...product,

    /*
     * Selalu hasilkan image_url yang
     * sudah siap dipakai browser.
     */
    image_url: imageUrl,

    units: Array.isArray(product?.units)
      ? product.units
      : [],

    variants: Array.isArray(
      product?.variants
    )
      ? product.variants
      : [],

    stocks: Array.isArray(
      product?.stocks
    )
      ? product.stocks
      : [],

    gallery: Array.isArray(
      product?.gallery
    )
      ? product.gallery
          .map((item: any) => {
            const value =
              typeof item === "string"
                ? item
                : item?.url ??
                  item?.image_url ??
                  item?.imageUrl;

            return buildImageUrl(value);
          })
          .filter(
            (
              value: string | undefined
            ): value is string =>
              Boolean(value)
          )
      : [],
  };
}

/* ==================================================
 * FETCH PRODUCTS
 * ================================================== */

export async function fetchProducts(
  apiEndpoint: string,
  mode: "TENANT" | "UNIT",
  tenantId?: string,
  unitUuid?: string
): Promise<ProductItem[]> {
  const params = new URLSearchParams();

  if (mode === "TENANT" && tenantId) {
    params.set("tenant_id", tenantId);
  }

  if (mode === "UNIT" && unitUuid) {
    params.set("unit_uuid", unitUuid);
  }

  // Gunakan origin API yang sama dengan service katalog lainnya. API_BASE
  // sudah menghapus suffix /api, sedangkan apiEndpoint membawa path lengkap.
  const query = params.toString();
  const url = `${API_BASE}${apiEndpoint.startsWith("/") ? "" : "/"}${apiEndpoint}${query ? `?${query}` : ""}`;
  const response = await fetch(url, {
    credentials: "include",
    cache: "no-store",
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const message = result?.message || result?.error;
    throw new Error(Array.isArray(message) ? message.join(", ") : message || `Gagal memuat produk (${response.status})`);
  }

  let payload = result;
  let rawProducts: any[] = [];
  for (let depth = 0; depth < 4; depth += 1) {
    if (Array.isArray(payload)) {
      rawProducts = payload;
      break;
    }
    if (!payload || typeof payload !== "object") break;
    payload = payload.data ?? payload.items ?? payload.products ?? payload.rows;
  }

  return rawProducts.map(normalizeProduct);
}
/* ==================================================
 * PUBLISH / UNPUBLISH
 * ================================================== */

export async function toggleProductPublish(
  apiEndpoint: string,
  mode: "TENANT" | "UNIT",
  tenantId: string | undefined,
  unitUuid: string | undefined,
  product: ProductItem
): Promise<void> {
  const action =
    product.is_published
      ? "unpublish"
      : "publish";

  const params = new URLSearchParams();

  if (mode === "TENANT" && tenantId) {
    params.set("tenant_id", tenantId);
  }

  if (mode === "UNIT" && unitUuid) {
    params.set("unit_uuid", unitUuid);
  }

  const res = await fetch(
    `${apiEndpoint}/${product.id}/${action}?${params.toString()}`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );

  if (!res.ok) {
    throw new Error(
      "Gagal memperbarui status publish."
    );
  }
}

/* ==================================================
 * DELETE PRODUCT
 * ================================================== */

export async function deleteProduct(
  apiEndpoint: string,
  productId: string,
  mode: "TENANT" | "UNIT",
  tenantId?: string,
  unitUuid?: string
): Promise<void> {
  const params = new URLSearchParams();

  if (mode === "TENANT" && tenantId) {
    params.set("tenant_id", tenantId);
  }

  if (mode === "UNIT" && unitUuid) {
    params.set("unit_uuid", unitUuid);
  }

  const query = params.toString();

  const url =
    `${apiEndpoint}/${productId}` +
    (query ? `?${query}` : "");

  const res = await fetch(url, {
    method: "DELETE",
    credentials: "include",
  });

  const result = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      result?.message ||
        result?.error ||
        `Gagal menghapus produk (${res.status})`
    );
  }
}
/* ==================================================
 * TOGGLE ACTIVE
 * ================================================== */

export async function toggleProductActive(
  apiEndpoint: string,
  mode: "TENANT" | "UNIT",
  tenantId?: string,
  unitUuid?: string,
  productId?: string
): Promise<void> {
  if (!productId) {
    throw new Error("Product ID tidak valid.");
  }

  const params = new URLSearchParams();

  if (mode === "TENANT" && tenantId) {
    params.set("tenant_id", tenantId);
  }

  if (mode === "UNIT" && unitUuid) {
    params.set("unit_uuid", unitUuid);
  }

  const query = params.toString();

  const res = await fetch(
    `${apiEndpoint}/${productId}/toggle-active${query ? `?${query}` : ""}`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );

  const result = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      result?.message ||
      result?.error ||
      `Gagal mengubah status produk (${res.status})`
    );
  }
}

/* ==================================================
 * TOGGLE VARIANT ACTIVE
 * ================================================== */

export async function toggleVariantActive(
  apiEndpoint: string,
  productId: string,
  variantId: string
): Promise<void> {
  const res = await fetch(
    `${apiEndpoint}/${productId}/variants/${variantId}/toggle-active`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );

  const result = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      result?.message ||
      result?.error ||
      `Gagal mengubah status variant (${res.status})`
    );
  }
}

/* ==================================================
 * DELETE VARIANT
 * ================================================== */

export async function deleteVariant(
  apiEndpoint: string,
  productId: string,
  variantId: string,
  tenantId?: string,
  unitUuid?: string,
): Promise<void> {
  const params = new URLSearchParams();

  if (tenantId) {
    params.set("tenant_id", tenantId);
  }

  if (unitUuid) {
    params.set("unit_uuid", unitUuid);
  }

  const query = params.toString();

  const res = await fetch(
    `${apiEndpoint}/${productId}/variants/${variantId}${
      query ? `?${query}` : ""
    }`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );

  const result = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      result?.message ||
      result?.error ||
      `Gagal menghapus variant (${res.status})`
    );
  }
}
