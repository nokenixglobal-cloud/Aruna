// ===================================================
// apps/web/shared/unit-features/products/products-create/services/productCreate.service.ts
// ===================================================

import type {
  ProductCreatePayload,
  ProductCreateResponse,
} from "../types/productCreate.types";

type CreateProductParams = {
  apiEndpoint: string;
  mode: "TENANT" | "UNIT";
  tenantId?: string;
  unitUuid?: string;
  payload: ProductCreatePayload;
};

// ===================================================
// CREATE PRODUCT
// ===================================================

/**
 * Create a new product.
 *
 * Product ID akan digunakan untuk upload
 * gallery dan video setelah product berhasil dibuat.
 */
export async function createProduct({
  apiEndpoint,
  mode,
  tenantId,
  unitUuid,
  payload,
}: CreateProductParams): Promise<ProductCreateResponse> {
  const params = new URLSearchParams();

  if (mode === "TENANT" && tenantId) {
    params.set("tenant_id", tenantId);
  }

  if (mode === "UNIT" && unitUuid) {
    params.set("unit_uuid", unitUuid);
  }

  const response = await fetch(
    `${apiEndpoint}?${params.toString()}`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      credentials: "include",

      body: JSON.stringify({
        ...payload,
        tenant_id:
          mode === "TENANT"
            ? tenantId ?? null
            : null,
        unit_uuid:
          mode === "UNIT"
            ? unitUuid ?? null
            : null,
      }),
    },
  );

  if (!response.ok) {
    const errorText =
      await response.text();

    console.error(
      "CREATE PRODUCT ERROR:",
      errorText,
    );

    throw new Error(
      errorText ||
        `Gagal membuat produk: ${response.status}`,
    );
  }

  const result =
    await response.json();

  const productId =
    result?.data?.id ??
    result?.id;

  if (!productId) {
    throw new Error(
      "Product ID tidak ditemukan",
    );
  }

  return {
    ...result,
    id: String(productId),
  };
}

// ===================================================
// PRODUCT GALLERY
// ===================================================

type UploadProductGalleryParams = {
  apiBaseUrl: string;
  productId: string;
  files: File[];
};

/**
 * Upload product gallery images.
 *
 * Semua image dikirim dalam SATU request.
 *
 * Backend:
 * POST /upload/product-image?productId=...
 *
 * Field:
 * file[]
 *
 * Backend menggunakan FilesInterceptor("file", 10),
 * sehingga semua gambar dapat diproses sekaligus.
 */
export async function uploadProductGallery({
  apiBaseUrl,
  productId,
  files,
}: UploadProductGalleryParams): Promise<void> {
  if (!files.length) {
    return;
  }

  const imageFiles =
    files.filter((file) =>
      file.type.startsWith("image/"),
    );

  if (!imageFiles.length) {
    return;
  }

  const formData =
    new FormData();

  for (const file of imageFiles) {
    formData.append(
      "file",
      file,
    );
  }

  const response =
    await fetch(
      `${apiBaseUrl}/upload/product-image?productId=${encodeURIComponent(
        productId,
      )}`,
      {
        method: "POST",

        credentials: "include",

        body: formData,
      },
    );

  if (!response.ok) {
    const errorText =
      await response.text();

    console.error(
      "UPLOAD PRODUCT GALLERY ERROR:",
      errorText,
    );

    throw new Error(
      errorText ||
        `Gagal upload gallery produk: ${response.status}`,
    );
  }
}

// ===================================================
// PRODUCT VIDEO
// ===================================================

type UploadProductVideoParams = {
  apiBaseUrl: string;
  productId: string;
  file: File;
};

/**
 * Upload one product video.
 *
 * Backend akan:
 * 1. Menyimpan file ke uploads/products-video/
 * 2. Membuat public URL
 * 3. Menyimpan URL tersebut ke products.video_url
 *
 * Endpoint:
 * POST /upload/product-video?productId=...
 *
 * Field:
 * file
 */
export async function uploadProductVideo({
  apiBaseUrl,
  productId,
  file,
}: UploadProductVideoParams): Promise<string> {
  if (!file) {
    throw new Error(
      "File video tidak ditemukan",
    );
  }

  if (
    !file.type.startsWith("video/")
  ) {
    throw new Error(
      "File yang dipilih bukan video",
    );
  }

  const formData =
    new FormData();

  formData.append(
    "file",
    file,
  );

  const response =
    await fetch(
      `${apiBaseUrl}/upload/product-video?productId=${encodeURIComponent(
        productId,
      )}`,
      {
        method: "POST",

        credentials: "include",

        body: formData,
      },
    );

  if (!response.ok) {
    const errorText =
      await response.text();

    console.error(
      "UPLOAD PRODUCT VIDEO ERROR:",
      errorText,
    );

    throw new Error(
      errorText ||
        `Gagal upload video produk: ${response.status}`,
    );
  }

  const result =
    await response.json();

  const videoUrl =
    result?.video_url ??
    result?.url ??
    result?.data?.video_url ??
    result?.data?.url;

  if (!videoUrl) {
    throw new Error(
      "URL video tidak ditemukan setelah upload",
    );
  }

  return String(videoUrl);
}
