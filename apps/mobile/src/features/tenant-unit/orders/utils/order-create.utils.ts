import type { OrderCreateProduct } from '../types/order-create.types';

export type OrderCalculationType = 'm' | 'cm' | 'mm' | 'm2' | 'cm2' | 'mm2' | 'm3' | 'cm3' | 'mm3' | 'custom' | 'unit';

export function normalizeOrderCalculationType(value: unknown): OrderCalculationType {
  const raw = String(value ?? '').trim().toLowerCase().replace(/[¹]/g, '1').replace(/\s+/g, '').replace(/,/g, '.');
  if (['m', 'meter', 'meters', 'metre', 'metres', 'm1'].includes(raw)) return 'm';
  if (['cm', 'centimeter', 'centimeters', 'centimetre', 'centimetres', 'cm1'].includes(raw)) return 'cm';
  if (['mm', 'millimeter', 'millimeters', 'millimetre', 'millimetres', 'mm1'].includes(raw)) return 'mm';
  if (['m2', 'm²', 'm^2', 'sqm', 'sq.m', 'meter2', 'meterpersegi', 'meterkuadrat'].includes(raw)) return 'm2';
  if (['cm2', 'cm²', 'cm^2', 'sqcm', 'cmpersegi', 'cmkuadrat', 'centimeter2'].includes(raw)) return 'cm2';
  if (['mm2', 'mm²', 'mm^2', 'sqmm', 'mmpersegi', 'mmkuadrat', 'millimeter2'].includes(raw)) return 'mm2';
  if (['m3', 'm³', 'm^3', 'cbm', 'cum', 'meter3', 'meterkubik', 'metrekubik'].includes(raw)) return 'm3';
  if (['cm3', 'cm³', 'cm^3', 'cc', 'centimeter3', 'centimeterkubik'].includes(raw)) return 'cm3';
  if (['mm3', 'mm³', 'mm^3', 'millimeter3', 'millimeterkubik'].includes(raw)) return 'mm3';
  if (['custom', 'customvalue', 'custom_value'].includes(raw)) return 'custom';
  return 'unit';
}

export function getOrderCalculationType(product: OrderCreateProduct) {
  const type = normalizeOrderCalculationType(product.calculationType);
  return type === 'unit' ? normalizeOrderCalculationType(product.unitName) : type;
}

export function orderDimensionUnit(type: OrderCalculationType) {
  if (type === 'cm' || type === 'cm2' || type === 'cm3') return 'cm';
  if (type === 'mm' || type === 'mm2' || type === 'mm3') return 'mm';
  return 'm';
}

export function calculateOrderItem(product: OrderCreateProduct, values: { quantity: number; width: number; height: number; depth: number; customValue: number }) {
  const type = getOrderCalculationType(product);
  const qty = Math.max(values.quantity || 0, 0);
  const toMeter = (n: number) => type === 'cm' || type === 'cm2' || type === 'cm3' ? n / 100 : type === 'mm' || type === 'mm2' || type === 'mm3' ? n / 1000 : n;
  let measure = 1;
  let area: number | null = null;
  let volume: number | null = null;
  if (type === 'm' || type === 'cm' || type === 'mm') measure = toMeter(values.width || 0);
  else if (type === 'm2' || type === 'cm2' || type === 'mm2') {
    measure = toMeter(values.width || 0) * toMeter(values.height || 0);
    area = (values.width || 0) * (values.height || 0);
  } else if (type === 'm3' || type === 'cm3' || type === 'mm3') {
    measure = toMeter(values.width || 0) * toMeter(values.height || 0) * toMeter(values.depth || 0);
    volume = (values.width || 0) * (values.height || 0) * (values.depth || 0);
  } else if (type === 'custom') measure = Math.max(values.customValue || 0, 0);
  const totalPrice = Math.max(product.price, 0) * measure * qty;
  return {
    totalPrice,
    basePrice: qty > 0 ? totalPrice / qty : 0,
    meta: { width: values.width || null, height: values.height || null, depth: values.depth || null, qty, area, volume, customValue: values.customValue || null },
  };
}

export function formatOrderCurrency(value: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number.isFinite(value) ? value : 0);
}

export function formatOrderNumber(value: string) {
  const normalized = value.trim().replace(/\s/g, '').replace(',', '.');
  const number = Number(normalized);
  return Number.isFinite(number) && number >= 0 ? number : 0;
}
