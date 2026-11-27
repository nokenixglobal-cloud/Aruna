//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-master\services\assembledProductsMaster.service.ts
//===============================================================================

import type {
  AssembledProduct,
  AssembledProductMode,
} from "../types/assembledProductsMaster.types";

/* ============================================================
   RESPONSE
============================================================ */

type AssembledProductsResponse = {
  data?: AssembledProduct[];
  message?: string;
  error?: string;
};

/* ============================================================
   PARAMS
============================================================ */

export type GetAssembledProductsParams = {
  mode: AssembledProductMode;
  entityId: string;
  apiEndpoint: string;
};

/* ============================================================
   OWNERSHIP PARAMS
============================================================ */

function getOwnershipParams(
  mode: AssembledProductMode,
  entityId: string,
): URLSearchParams {
  if (!entityId) {
    throw new Error(
      mode === "TENANT"
        ? "Tenant aktif belum tersedia."
        : "Unit usaha aktif belum tersedia.",
    );
  }

  const params =
    new URLSearchParams();

  if (mode === "TENANT") {
    params.set(
      "tenant_id",
      entityId,
    );
  } else {
    params.set(
      "unit_uuid",
      entityId,
    );
  }

  return params;
}

/* ============================================================
   IMAGE URL
============================================================ */

function resolveImageUrl(
  imageUrl: string | null | undefined,
  apiEndpoint: string,
): string | null {
  if (!imageUrl) {
    return null;
  }

  const value =
    imageUrl.trim();

  if (!value) {
    return null;
  }

  /*
   * URL sudah absolute:
   *
   * http://...
   * https://...
   * data:...
   * blob:...
   */
  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:") ||
    value.startsWith("blob:")
  ) {
    return value;
  }

  /*
   * API endpoint biasanya berbentuk:
   *
   * http://localhost:4000/api/assembled-products
   *
   * Kita ambil origin-nya saja:
   *
   * http://localhost:4000
   */
  try {
    const apiOrigin =
      new URL(apiEndpoint).origin;

    /*
     * Backend mengirim:
     *
     * /uploads/products-assembled/xxx.jpg
     *
     * Maka hasil akhirnya:
     *
     * http://localhost:4000/uploads/products-assembled/xxx.jpg
     */
    if (value.startsWith("/")) {
      return `${apiOrigin}${value}`;
    }

    return `${apiOrigin}/${value}`;
  } catch {
    /*
     * Fallback jika apiEndpoint bukan absolute URL.
     *
     * Jangan membuat URL palsu.
     * Kembalikan value asli supaya perilaku lama
     * tetap terjaga.
     */
    return value;
  }
}

/* ============================================================
   GET ASSEMBLED PRODUCTS
============================================================ */

export async function getAssembledProducts({
  mode,
  entityId,
  apiEndpoint,
}: GetAssembledProductsParams): Promise<
  AssembledProduct[]
> {
  const params =
    getOwnershipParams(
      mode,
      entityId,
    );

  const response =
    await fetch(
      `${apiEndpoint}?${params.toString()}`,
      {
        credentials:
          "include",
        cache: "no-store",
      },
    );

  const result =
    (await response
      .json()
      .catch(
        () => null,
      )) as
      | AssembledProductsResponse
      | null;

  if (!response.ok) {
    throw new Error(
      result?.message ||
        result?.error ||
        `Gagal memuat produk rakitan (${response.status})`,
    );
  }

  if (!Array.isArray(result?.data)) {
    return [];
  }

  return result.data.map(
    (item) => ({
      ...item,
      image_url:
        resolveImageUrl(
          item.image_url,
          apiEndpoint,
        ),
    }),
  );
}

/* ============================================================
   PUBLISH / UNPUBLISH
============================================================ */

export async function toggleAssembledProductPublish(
  apiEndpoint: string,
  mode: AssembledProductMode,
  entityId: string,
  product: AssembledProduct,
): Promise<void> {
  const params =
    getOwnershipParams(
      mode,
      entityId,
    );

  const action =
    product.is_published
      ? "unpublish"
      : "publish";

  const response =
    await fetch(
      `${apiEndpoint}/${product.id}/${action}?${params.toString()}`,
      {
        method: "PUT",
        credentials: "include",
      },
    );

  const result =
    await response
      .json()
      .catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message ||
        result?.error ||
        "Gagal memperbarui status publish produk rakitan.",
    );
  }
}

/* ============================================================
   TOGGLE ACTIVE
============================================================ */

export async function toggleAssembledProductActive(
  apiEndpoint: string,
  mode: AssembledProductMode,
  entityId: string,
  productId: string,
): Promise<void> {
  const params =
    getOwnershipParams(
      mode,
      entityId,
    );

  const response =
    await fetch(
      `${apiEndpoint}/${productId}/toggle-active?${params.toString()}`,
      {
        method: "PUT",
        credentials: "include",
      },
    );

  const result =
    await response
      .json()
      .catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message ||
        result?.error ||
        "Gagal mengubah status produk rakitan.",
    );
  }
}

/* ============================================================
   DELETE
============================================================ */

export async function deleteAssembledProduct(
  apiEndpoint: string,
  mode: AssembledProductMode,
  entityId: string,
  productId: string,
): Promise<void> {
  const params =
    getOwnershipParams(
      mode,
      entityId,
    );

  const response =
    await fetch(
      `${apiEndpoint}/${productId}?${params.toString()}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );

  const result =
    await response
      .json()
      .catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message ||
        result?.error ||
        "Gagal menghapus produk rakitan.",
    );
  }
}