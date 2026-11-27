import { apiRequest } from '@/lib/api';
import type { OrderMode } from '../types/order.types';
import type { OrderCreateManpower, OrderCreateProduct, OrderCreateUnit } from '../types/order-create.types';

function rowsOf(payload: any): any[] {
  let value = payload;
  for (let depth = 0; depth < 6; depth += 1) {
    if (Array.isArray(value)) return value;
    value = value?.data ?? value?.items ?? value?.products ?? value?.rows ?? value?.result;
  }
  return [];
}

function unitsOf(units: any, fallbackName: unknown, fallbackPrice: unknown): OrderCreateUnit[] {
  const mapped = Array.isArray(units) ? units.map((unit: any, index: number) => ({
    id: String(unit.unit_id ?? unit.id ?? unit.product_unit_id ?? `unit-${index}`),
    name: String(unit.name ?? unit.unit_name ?? unit.nama_satuan ?? unit.symbol ?? 'Pcs'),
    price: Number(unit.price ?? unit.selling_price ?? unit.harga_jual ?? fallbackPrice ?? 0),
    isBase: Boolean(unit.is_base ?? unit.is_default ?? unit.is_primary),
  })).filter((unit: OrderCreateUnit) => unit.name && Number.isFinite(unit.price) && unit.price >= 0) : [];
  if (mapped.length) return mapped;
  return [{ id: 'base', name: String(fallbackName ?? 'Pcs'), price: Number(fallbackPrice ?? 0), isBase: true }];
}

function mapProduct(product: any, variant?: any): OrderCreateProduct {
  const source = variant ?? product;
  const id = String(source.id ?? source.uuid ?? product.id ?? product.uuid ?? '');
  const productId = String(product.id ?? product.uuid ?? id);
  const price = Number(source.price ?? source.selling_price ?? product.price ?? product.harga ?? 0);
  const units = unitsOf(source.units ?? product.units, source.unit_name ?? source.unit ?? product.unit_name ?? product.unit, price);
  const primary = units.find((unit) => unit.isBase) ?? units[0];
  const stockValue = source.stock ?? source.stock_quantity ?? source.available_stock ?? source.current_stock ?? source.stok ?? product.stock ?? product.stock_quantity ?? product.available_stock ?? product.current_stock ?? product.stok;
  const stock = stockValue == null || !Number.isFinite(Number(stockValue)) ? null : Number(stockValue);
  return {
    id,
    productId,
    variantId: variant ? id : null,
    assembledId: null,
    name: [product.name ?? product.nama_produk ?? product.product_name, variant?.name ?? variant?.variant_name].filter(Boolean).join(' - ') || 'Produk',
    barcode: String(variant?.barcode ?? variant?.barcode_value ?? variant?.product_code ?? variant?.sku ?? product.barcode ?? product.barcode_value ?? product.product_code ?? product.kode_produk ?? product.sku ?? ''),
    stock,
    stockUnitName: String(primary?.name ?? source.unit_name ?? source.unit ?? product.unit_name ?? product.unit ?? 'Pcs'),
    price: primary?.price ?? price,
    calculationType: String(source.calculation_type ?? source.calculationType ?? product.calculation_type ?? product.calculationType ?? primary?.name ?? 'unit'),
    unitName: String(primary?.name ?? source.unit_name ?? source.unit ?? product.unit_name ?? product.unit ?? 'Pcs'),
    units,
    productType: 'product',
  };
}

function mapAssembled(product: any): OrderCreateProduct {
  const id = String(product.id ?? product.uuid ?? '');
  const costing = product.costing ?? {};
  const materials = Array.isArray(product.materials) ? product.materials : [];
  const subtotalMaterial = materials.reduce((sum: number, item: any) => sum + Number(item.quantity ?? 0) * Number(item.cost_per_unit ?? item.unit_price ?? 0), 0);
  const price = Number(product.price ?? costing.estimated_price ?? costing.total_cost ?? product.cost_estimate ?? 0);
  const unitName = String(product.pricing_unit_symbol ?? product.pricing_unit_name ?? product.unit_symbol ?? product.unit_name ?? product.unit ?? 'Pcs');
  const stockValue = product.stock ?? product.stock_quantity ?? product.available_stock ?? product.current_stock ?? product.stok;
  const stock = stockValue == null || !Number.isFinite(Number(stockValue)) ? null : Number(stockValue);
  const normalizedMaterials = materials.map((material: any) => ({
    id: material.id ?? null,
    product_id: material.product_id ?? null,
    variant_id: material.variant_id ?? null,
    name: material.name ?? '',
    quantity: Number(material.quantity ?? 0),
    cost_per_unit: Number(material.cost_per_unit ?? 0),
    coefficient: Number(material.coefficient ?? 0),
    unit_price: Number(material.unit_price ?? 0),
    unit_name: material.unit_name ?? '',
  }));
  return {
    id: `assembled-${id}`,
    productId: null,
    variantId: null,
    assembledId: id,
    name: String(product.name ?? product.nama_produk ?? 'Produk rakitan'),
    barcode: String(product.barcode ?? product.barcode_value ?? product.product_code ?? product.kode_produk ?? product.sku ?? ''),
    stock,
    stockUnitName: unitName,
    price,
    calculationType: String(product.calculation_type ?? product.calculationType ?? unitName),
    unitName,
    units: [{ id: 'base', name: unitName, price, isBase: true }],
    productType: 'assembled',
    assembledSpec: {
      materials: normalizedMaterials,
      overhead: Number(costing.overhead_value ?? costing.overhead_cost ?? 0),
      labor: Number(costing.labor_value ?? costing.labor_cost ?? 0),
      profit: Number(costing.profit_value ?? costing.profit_cost ?? 0),
      subtotal_material: subtotalMaterial,
      total_price: price,
    },
  };
}

function ownerQuery(mode: OrderMode, contextUuid: string) {
  const query = new URLSearchParams();
  query.set(mode === 'TENANT' ? 'tenant_id' : 'unit_uuid', contextUuid);
  return query.toString();
}

export async function getOrderCreateProducts(token: string, mode: OrderMode, contextUuid: string): Promise<OrderCreateProduct[]> {
  const query = ownerQuery(mode, contextUuid);
  const [productPayload, assembledPayload] = await Promise.all([
    apiRequest<any>(`/products?${query}`, token),
    apiRequest<any>(`/assembled-products?${query}`, token),
  ]);
  const normal = rowsOf(productPayload).flatMap((product) => {
    const variants = Array.isArray(product.variants) ? product.variants : [];
    return variants.length ? variants.map((variant: any) => mapProduct(product, variant)) : [mapProduct(product)];
  });
  const assembled = rowsOf(assembledPayload).map(mapAssembled);
  return [...normal, ...assembled].filter((item) => item.id && item.price >= 0);
}

export async function getOrderCreateManpower(token: string, unitUuid: string): Promise<OrderCreateManpower[]> {
  const payload = await apiRequest<any>(`/company-hrd/manpower?unit_uuid=${encodeURIComponent(unitUuid)}`, token);
  return rowsOf(payload).map((row) => ({
    id: String(row.id ?? row.manpower_id ?? ''),
    name: String(row.nama ?? row.name ?? row.full_name ?? 'PIC'),
    phone: String(row.no_hp ?? row.phone ?? row.hp ?? ''),
    position: String(row.jabatan_name ?? row.position_name ?? row.position ?? ''),
  })).filter((item) => item.id);
}

export async function createOrder(token: string, payload: Record<string, unknown>) {
  return apiRequest<any>('/inventory/orders', token, { method: 'POST', body: JSON.stringify(payload) });
}
