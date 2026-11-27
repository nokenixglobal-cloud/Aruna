//======================================================
// apps\web\shared\unit-features\penjualan\types\cart.ts
//======================================================

import type {
  ProductUnit,
  ProductStock,
} from "./product";

/* =====================================================
   CART ITEM
===================================================== */

export interface CartItem {
  /**
   * ID item di cart.
   * Berisi variant_id jika produk variant,
   * atau product_id jika produk biasa.
   */
  id: string;

  product_id?: string | null;

  variant_id?: string | null;

  assembled_id?: string | null;

  name: string;

  qty: number;

  /**
   * Unit yang sedang dipilih.
   */
  unit?: string;

  /**
   * Harga aktif berdasarkan unit.
   */
  price: number;

  /**
   * Daftar unit yang tersedia.
   */
  units: ProductUnit[];

  stock?: number;

  /**
   * ID warehouse yang digunakan
   * untuk pengurangan stock saat checkout.
   */
  warehouse_id?: string | null;

  /**
   * Nama warehouse.
   */
  warehouse?: string;

  /**
   * Daftar stock per warehouse.
   */
  stocks?: ProductStock[];

  image_url?: string;
}

/* =====================================================
   CART SUMMARY
===================================================== */

export interface CartSummary {
  subtotal: number;
  discount: number;
  dpp: number;
  tax: number;
  service: number;
  grandTotal: number;
}

/* =====================================================
   CHECKOUT ITEM
===================================================== */

export interface CheckoutItem {
  product_id?: string | null;

  variant_id?: string | null;

  assembled_id?: string | null;

  name: string;

  qty: number;

  unit_id?: string;

  price: number;

  subtotal: number;

  /**
   * ID warehouse untuk pengurangan stock.
   */
  warehouse_id?: string | null;
}
