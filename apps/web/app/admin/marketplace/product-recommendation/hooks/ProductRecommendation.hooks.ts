// ======================================================
// apps\web\app\admin\marketplace\product-recommendation\hooks\ProductRecommendation.hooks.ts
// ======================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  ProductRecommendation,
  ProductRecommendationFormData,
} from "../types/ProductRecommendation.types";

import {
  createProductRecommendation,
  deleteProductRecommendation,
  getProductRecommendations,
  toggleProductRecommendation,
  updateProductRecommendation,
} from "../services/product-recommendation.service";

// =====================================================
// HOOK
// =====================================================

export const useProductRecommendations = () => {
  const [data, setData] =
    useState<ProductRecommendation[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  // ===================================================
  // LOAD DATA
  // ===================================================

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const items =
        await getProductRecommendations();

      setData(items);
    } catch (error) {
      console.error(
        "LOAD PRODUCT RECOMMENDATIONS ERROR:",
        error,
      );

      setData([]);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal mengambil pengaturan rekomendasi produk.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // ===================================================
  // SAVE
  // ===================================================

  const save = useCallback(
    async (
      payload: ProductRecommendationFormData,
      editId?: string | null,
    ) => {
      if (!payload.name.trim()) {
        return;
      }

      try {
        setLoading(true);
        setErrorMessage(null);

        const normalizedPayload: ProductRecommendationFormData = {
          ...payload,
          name: payload.name.trim(),
          code: payload.code.trim(),
          item_limit:
            Math.min(
              Math.max(
                Number(payload.item_limit) || 8,
                1,
              ),
              100,
            ),
          sort_order:
            Math.max(
              Number(payload.sort_order) || 0,
              0,
            ),
          is_active:
            Boolean(payload.is_active),
          config:
            payload.config ?? {},
        };

        if (editId) {
          await updateProductRecommendation(
            editId,
            normalizedPayload,
          );
        } else {
          await createProductRecommendation(
            normalizedPayload,
          );
        }

        await loadData();
      } catch (error) {
        console.error(
          "SAVE PRODUCT RECOMMENDATION ERROR:",
          error,
        );

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal menyimpan pengaturan rekomendasi produk.",
        );

        throw error;
      } finally {
        setLoading(false);
      }
    },
    [loadData],
  );

  // ===================================================
  // DELETE
  // ===================================================

  const remove = useCallback(
    async (id: string) => {
      try {
        setLoading(true);
        setErrorMessage(null);

        await deleteProductRecommendation(id);

        await loadData();
      } catch (error) {
        console.error(
          "DELETE PRODUCT RECOMMENDATION ERROR:",
          error,
        );

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal menghapus pengaturan rekomendasi produk.",
        );

        throw error;
      } finally {
        setLoading(false);
      }
    },
    [loadData],
  );

  // ===================================================
  // TOGGLE
  // ===================================================

  const toggle = useCallback(
    async (id: string) => {
      const item = data.find(
        (current) => current.id === id,
      );

      if (!item) {
        return;
      }

      try {
        setLoading(true);
        setErrorMessage(null);

        await toggleProductRecommendation(
          id,
          !item.is_active,
        );

        await loadData();
      } catch (error) {
        console.error(
          "TOGGLE PRODUCT RECOMMENDATION ERROR:",
          error,
        );

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengubah status rekomendasi produk.",
        );

        throw error;
      } finally {
        setLoading(false);
      }
    },
    [data, loadData],
  );

  // ===================================================
  // CLEAR ERROR
  // ===================================================

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  // ===================================================
  // RETURN
  // ===================================================

  return {
    data,
    setData,
    loading,
    errorMessage,
    loadData,
    save,
    remove,
    toggle,
    clearError,
  };
};

