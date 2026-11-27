//======================================================
// apps\web\shared\unit-features\penjualan\services\product.service.ts
//======================================================

import { mapProducts } from "../mappers/product.mapper";
import type { ApiProduct, Product } from "../types/product";
import type { PenjualanMode } from "../pages/PenjualanPage";

//======================================================
// CONFIG
//======================================================

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api"
).replace(/\/+$/, "").replace(/\/api$/i, "");

//======================================================
// SERVICE
//======================================================

export default class ProductService {
  static async getProducts(
    entityId: string,
    mode: PenjualanMode,
  ): Promise<Product[]> {
    if (!entityId) {
      return [];
    }

    const params = new URLSearchParams();

    if (mode === "TENANT") {
      params.set("tenant_id", entityId);
    } else {
      params.set("unit_uuid", entityId);
    }

    const response = await fetch(
      `${API_BASE}/api/products?${params.toString()}`,
      {
        credentials: "include",
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      const apiMessage = payload?.message ?? payload?.error ?? payload?.data?.message;
      const message = Array.isArray(apiMessage)
        ? apiMessage.filter(Boolean).join(" ")
        : typeof apiMessage === "string" && apiMessage.trim()
          ? apiMessage.trim()
          : "Gagal memuat data produk.";
      throw new Error(`${message} (HTTP ${response.status})`);
    }

    const result = await response.json();

    const products: ApiProduct[] =
      Array.isArray(result?.data)
        ? result.data
        : [];

    const filtered = products.filter(
      (product) => {
        if (mode === "TENANT") {
          return true;
        }

        return (
          !product.unit_uuid ||
          String(product.unit_uuid) ===
            String(entityId)
        );
      },
    );

    return mapProducts(
      filtered,
      API_BASE,
    );
  }
}
