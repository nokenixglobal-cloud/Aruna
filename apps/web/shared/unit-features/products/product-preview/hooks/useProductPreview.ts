//==============================================================================================
// apps\web\shared\unit-features\products\product-preview\hooks\useProductPreview.ts
//==============================================================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  fetchProductPreview,
} from "../services/productPreview.service";

import {
  normalizeProductPreview,
} from "../utils/productPreview.utils";

import type {
  ProductPreviewData,
  ProductPreviewMode,
} from "../types/productPreview.types";

type UseProductPreviewParams = {
  mode: ProductPreviewMode;

  tenantId?: string;
  unitUuid?: string;

  productId: string;
  apiEndpoint: string;
};

export default function useProductPreview({
  mode,
  tenantId,
  unitUuid,
  productId,
  apiEndpoint,
}: UseProductPreviewParams) {
  const [product, setProduct] =
    useState<ProductPreviewData | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const loadProduct = useCallback(
    async () => {
      const contextId =
        mode === "TENANT"
          ? tenantId
          : unitUuid;

      if (!contextId || !productId) {
        setProduct(null);
        setError(
          mode === "TENANT"
            ? "Tenant atau produk tidak ditemukan."
            : "Unit atau produk tidak ditemukan.",
        );
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const result =
          await fetchProductPreview({
            apiEndpoint,
            productId,
            mode,
            tenantId,
            unitUuid,
          });

        const normalized =
          normalizeProductPreview(result);

        if (!normalized.id) {
          throw new Error(
            "Data produk tidak valid.",
          );
        }

        setProduct(normalized);
      } catch (err) {
        setProduct(null);

        setError(
          err instanceof Error
            ? err.message
            : "Gagal mengambil detail produk.",
        );
      } finally {
        setLoading(false);
      }
    },
    [
      apiEndpoint,
      mode,
      tenantId,
      unitUuid,
      productId,
    ],
  );

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  return {
    product,
    loading,
    error,
    reload: loadProduct,
  };
}

