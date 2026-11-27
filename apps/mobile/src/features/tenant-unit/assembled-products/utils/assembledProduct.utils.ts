//=======================================================================================
//apps\mobile\src\features\tenant-unit\assembled-products\utils\assembledProduct.utils.ts
//=======================================================================================
import type { AssembledProduct, MaterialDraft } from '../types/assembledProduct.types';
export function unwrapRows(value: any): any[] { const data = value?.data ?? value?.items ?? value; return Array.isArray(data) ? data : []; }
export function unwrapEntity(value: any): any { return value?.data?.product ?? value?.data ?? value?.product ?? value; }
export function money(value: unknown) { const amount = Number(value ?? 0); return `Rp ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number.isFinite(amount) ? amount : 0)}`; }
export function normalizeAssembled(row: any): AssembledProduct {
  const components = Array.isArray(row?.components) ? row.components : Array.isArray(row?.materials) ? row.materials : [];
  return { ...row, id: String(row?.id ?? row?.uuid ?? ''), name: String(row?.name ?? row?.product_name ?? 'Produk rakitan'), component_count: Number(row?.component_count ?? components.length ?? 0), cost_estimate: row?.cost_estimate == null ? row?.costing?.estimated_price ?? null : Number(row.cost_estimate), image_url: row?.image_url ?? row?.gallery?.[0]?.url ?? row?.gallery?.[0] ?? null, components: components.map((item: any) => ({ ...item, product_id: String(item.product_id ?? ''), product_name: String(item.product_name ?? item.name ?? 'Komponen'), quantity: String(item.quantity ?? item.coefficient ?? 0), cost_per_unit: String(item.cost_per_unit ?? item.unit_price ?? 0), unit_name: String(item.unit_name ?? '') })) as MaterialDraft[] };
}
export function calculateCost(base: number, value: string, type: 'amount' | 'percent') { const amount = Math.max(0, Number(value) || 0); return type === 'percent' ? base * amount / 100 : amount; }
