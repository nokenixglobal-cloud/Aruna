// ===================================================
// apps/web/shared/unit-features/products/products-edit/services/productEdit.service.ts
// ===================================================

import type {
  ProductEditPayload,
  ProductEditResponse,
} from "../types/productEdit.types";

type FetchProductParams = {
  apiEndpoint: string;
  productId: string;
  tenantId?: string;
  unitUuid?: string;
};

/**
 * Ambil detail product untuk kebutuhan Edit.
 */
export async function fetchProductDetail({
  apiEndpoint,
  productId,
  tenantId,
  unitUuid,
}: FetchProductParams): Promise<ProductEditResponse> {
  const params = new URLSearchParams();

  if (tenantId) {
    params.set("tenant_id", tenantId);
  }

  if (unitUuid) {
    params.set("unit_uuid", unitUuid);
  }

  const query = params.toString();

  const url =
    `${apiEndpoint}/${encodeURIComponent(productId)}` +
    (query ? `?${query}` : "");

  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText =
      await response.text();

    console.error(
      "FETCH PRODUCT DETAIL ERROR:",
      errorText,
    );

    throw new Error(
      errorText ||
        `Gagal memuat detail produk: ${response.status}`,
    );
  }

  const result =
    await response.json();

  const productIdFromResponse =
    result?.data?.id ??
    result?.id ??
    productId;

  return {
    ...result,
    id: String(
      productIdFromResponse,
    ),
  };
}

type UpdateProductParams = {
  apiEndpoint: string;
  productId: string;
  tenantId?: string;
  unitUuid?: string;
  payload: ProductEditPayload;
};

/**
 * Update product.
 *
 * video_url dari payload mempertahankan
 * video lama jika tidak ada video baru.
 */
export async function updateProduct({
  apiEndpoint,
  productId,
  tenantId,
  unitUuid,
  payload,
}: UpdateProductParams): Promise<ProductEditResponse> {
  const params = new URLSearchParams();

  if (tenantId) {
    params.set("tenant_id", tenantId);
  }

  if (unitUuid) {
    params.set("unit_uuid", unitUuid);
  }

  const query = params.toString();

  const url =
    `${apiEndpoint}/${encodeURIComponent(productId)}` +
    (query ? `?${query}` : "");

  const response = await fetch(url, {
    method: "PUT",

    headers: {
      "Content-Type": "application/json",
    },

    credentials: "include",

    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText =
      await response.text();

    console.error(
      "UPDATE PRODUCT ERROR:",
      errorText,
    );

    throw new Error(
      errorText ||
        `Gagal memperbarui produk: ${response.status}`,
    );
  }

  const result =
    await response.json();

  return {
    ...result,
    id: String(
      result?.data?.id ??
        result?.id ??
        productId,
    ),
  };
}

type UploadProductGalleryParams = {
  apiBaseUrl: string;
  productId: string;
  files: File[];
};

/**
 * Upload gallery baru setelah product
 * berhasil di-update.
 */
export async function uploadProductGallery({
  apiBaseUrl,
  productId,
  files,
}: UploadProductGalleryParams): Promise<void> {
  if (!files.length) {
    return;
  }

  for (const file of files) {
    const formData =
      new FormData();

    formData.append(
      "file",
      file,
    );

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
        "UPLOAD PRODUCT IMAGE ERROR:",
        errorText,
      );

      throw new Error(
        errorText ||
          `Gagal upload gambar produk: ${response.status}`,
      );
    }
  }
}

/* ===================================================
   VIDEO UPLOAD
=================================================== */

type UploadProductVideoParams = {
  apiBaseUrl: string;
  productId: string;
  file: File;
};

/**
 * Upload video baru setelah product berhasil
 * di-update.
 *
 * Backend akan:
 * 1. menyimpan file video
 * 2. menghapus video lama
 * 3. meng-update video_url
 */
export async function uploadProductVideo({
  apiBaseUrl,
  productId,
  file,
}: UploadProductVideoParams): Promise<string> {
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
    result?.data?.video_url ??
    result?.video_url ??
    result?.data?.url ??
    result?.url;

  if (!videoUrl) {
    throw new Error(
      "Upload video berhasil tetapi URL video tidak ditemukan.",
    );
  }

  return String(
    videoUrl,
  );
}
