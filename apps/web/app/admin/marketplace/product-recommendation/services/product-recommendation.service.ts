// ======================================================
// apps\web\app\admin\marketplace\product-recommendation\services\product-recommendation.service.ts
// ======================================================

import type {
  ProductRecommendation,
  ProductRecommendationFormData,
} from "../types/ProductRecommendation.types";

import {
  mapItems,
  normalizeItems,
} from "../utils/product-recommendation.utils";

// =====================================================
// API BASE
// =====================================================

const getApiBase = () => {
  return (
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api"
  )
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");
};

// =====================================================
// RESPONSE ERROR
// =====================================================

const getResponseError = async (
  res: Response,
  fallbackMessage: string,
): Promise<Error> => {
  let message = `${fallbackMessage} (${res.status})`;

  try {
    const rawText = await res.text();

    if (!rawText) {
      return new Error(message);
    }

    let result: unknown;

    try {
      result = JSON.parse(rawText);
    } catch {
      result = rawText;
    }

    if (
      result &&
      typeof result === "object" &&
      "message" in result
    ) {
      const response = result as {
        message?: unknown;
      };

      if (typeof response.message === "string") {
        message = response.message;
      }

      if (Array.isArray(response.message)) {
        message = response.message.join(", ");
      }
    } else if (
      typeof result === "string" &&
      result.trim()
    ) {
      message = result;
    }
  } catch {
    // Gunakan fallback message.
  }

  return new Error(message);
};

// =====================================================
// GET ALL
// =====================================================

export const getProductRecommendations =
  async (): Promise<ProductRecommendation[]> => {
    const API = getApiBase();

    const res = await fetch(
      `${API}/api/marketplace/product-recommendation`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      },
    );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal mengambil pengaturan rekomendasi produk",
      );
    }

    const result = await res.json();

    return mapItems(
      normalizeItems(result),
    );
  };

// =====================================================
// GET BY CODE
// =====================================================

export const getProductRecommendationByCode =
  async (
    code: string,
  ): Promise<ProductRecommendation> => {
    const API = getApiBase();

    const res = await fetch(
      `${API}/api/marketplace/product-recommendation/${encodeURIComponent(code)}`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      },
    );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal mengambil pengaturan rekomendasi produk",
      );
    }

    const result = await res.json();

    if (
      result &&
      typeof result === "object" &&
      !Array.isArray(result)
    ) {
      const items = mapItems(
        normalizeItems(result),
      );

      if (items.length > 0) {
        return items[0];
      }

      return result as ProductRecommendation;
    }

    const items = mapItems(
      normalizeItems(result),
    );

    if (items.length > 0) {
      return items[0];
    }

    throw new Error(
      "Data pengaturan rekomendasi produk tidak valid",
    );
  };

// =====================================================
// CREATE
// =====================================================

export const createProductRecommendation =
  async (
    payload: ProductRecommendationFormData,
  ): Promise<void> => {
    const API = getApiBase();

    const res = await fetch(
      `${API}/api/marketplace/product-recommendation`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      },
    );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal menyimpan pengaturan rekomendasi produk",
      );
    }
  };

// =====================================================
// UPDATE
// =====================================================

export const updateProductRecommendation =
  async (
    id: string,
    payload: Partial<ProductRecommendationFormData>,
  ): Promise<void> => {
    const API = getApiBase();

    const res = await fetch(
      `${API}/api/marketplace/product-recommendation/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      },
    );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memperbarui pengaturan rekomendasi produk",
      );
    }
  };

// =====================================================
// DELETE
// =====================================================

export const deleteProductRecommendation =
  async (
    id: string,
  ): Promise<void> => {
    const API = getApiBase();

    const res = await fetch(
      `${API}/api/marketplace/product-recommendation/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal menghapus pengaturan rekomendasi produk",
      );
    }
  };

// =====================================================
// TOGGLE
// =====================================================

export const toggleProductRecommendation =
  async (
    id: string,
    isActive: boolean,
  ): Promise<void> => {
    await updateProductRecommendation(id, {
      is_active: isActive,
    });
  };

