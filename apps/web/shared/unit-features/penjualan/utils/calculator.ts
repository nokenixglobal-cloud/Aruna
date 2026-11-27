//======================================================
// apps\web\shared\unit-features\penjualan\utils\calculator.ts
//======================================================

import type {
  CartItem,
  CartSummary,
} from "../types/cart";

/* =====================================================
   NORMALIZE PRICE
===================================================== */

export function normalizePrice(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number)
    ? number
    : 0;
}

/* =====================================================
   ITEM TOTAL
===================================================== */

export function calculateItemTotal(
  item: Pick<CartItem, "price" | "qty">,
): number {

  return (
    normalizePrice(item.price) *
    Number(item.qty || 0)
  );
}

/* =====================================================
   SUB TOTAL
===================================================== */

export function calculateSubtotal(
  items: CartItem[],
): number {

  return items.reduce(
    (total, item) =>
      total + calculateItemTotal(item),
    0,
  );
}

/* =====================================================
   DISCOUNT
===================================================== */

export function calculateDiscount(
  subtotal: number,
  discount: number,
): number {

  return Math.min(
    normalizePrice(discount),
    subtotal,
  );
}

/* =====================================================
   DPP
===================================================== */

export function calculateDpp(
  subtotal: number,
  discount: number,
): number {

  return Math.max(
    subtotal - discount,
    0,
  );
}

/* =====================================================
   TAX
===================================================== */

export function calculateTax(
  dpp: number,
  taxRate: number,
): number {

  return dpp * (taxRate / 100);
}

/* =====================================================
   SERVICE
===================================================== */

export function calculateService(
  dpp: number,
  serviceRate: number,
): number {

  return dpp * (serviceRate / 100);
}

/* =====================================================
   GRAND TOTAL
===================================================== */

export function calculateGrandTotal(
  dpp: number,
  tax: number,
  service: number,
): number {

  return dpp + tax + service;
}

/* =====================================================
   CART SUMMARY
===================================================== */

export function calculateCartSummary(
  items: CartItem[],
  options?: {
    discount?: number;
    taxRate?: number;
    serviceRate?: number;
  },
): CartSummary {

  const subtotal = calculateSubtotal(
    items,
  );

  const discount = calculateDiscount(
    subtotal,
    options?.discount ?? 0,
  );

  const dpp = calculateDpp(
    subtotal,
    discount,
  );

  const tax = calculateTax(
    dpp,
    options?.taxRate ?? 0,
  );

  const service = calculateService(
    dpp,
    options?.serviceRate ?? 0,
  );

  const grandTotal = calculateGrandTotal(
    dpp,
    tax,
    service,
  );

  return {
    subtotal,
    discount,
    dpp,
    tax,
    service,
    grandTotal,
  };
}