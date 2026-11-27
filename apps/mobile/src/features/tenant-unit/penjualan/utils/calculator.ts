//==================================================================
//apps/mobile/src/features/tenant-unit/penjualan/utils/calculator.ts
//==================================================================
import type { PosCartItem, PosSettings, PosTotals } from '../types/penjualan.types';

export function calculateTotals(items: PosCartItem[], settings: PosSettings): PosTotals {
  const subtotal = items.reduce((total, item) => total + item.qty * item.unit_price, 0);
  const discount = Math.min(Math.max(settings.defaultDiscount, 0), subtotal);
  const dpp = Math.max(subtotal - discount, 0);
  const tax = dpp * Math.max(settings.taxRate, 0) / 100;
  const service = dpp * Math.max(settings.serviceRate, 0) / 100;
  return { subtotal, discount, dpp, tax, service, grandTotal: dpp + tax + service };
}
