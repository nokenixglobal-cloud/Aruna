//======================================================
// apps\web\shared\unit-features\penjualan\hooks\usePenjualanProducts.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import ProductService from "../services/product.service";

import type { Product } from "../types/product";
import type { PenjualanMode } from "../pages/PenjualanPage";

//======================================================
// PROPS
//======================================================

interface UsePenjualanProductsProps {
  mode: PenjualanMode;
  entityId: string;
}

//======================================================
// HOOK
//======================================================

export default function usePenjualanProducts({
  mode,
  entityId,
}: UsePenjualanProductsProps) {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  //====================================================
  // LOAD PRODUCTS
  //====================================================

  const loadProducts = useCallback(async () => {
    if (!entityId) {
      setProducts([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const result = await ProductService.getProducts(
        entityId,
        mode,
      );

      setProducts(result);
    } catch (err: any) {
      console.error(err);
      setError(
        err?.message ?? "Gagal memuat produk.",
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [entityId, mode]);

  //====================================================
  // EFFECT
  //====================================================

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  //====================================================
  // RETURN
  //====================================================

  return {
    loading,
    error,
    products,
    reload: loadProducts,
  };
}