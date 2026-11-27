import type { PosCartItem } from '../types/penjualan.types';

/** Maps order lines for payment display without adding them to the active POS cart. */
export function mapPosOrderPaymentItems(orderId: string, orderItems: Array<Record<string, any>>): PosCartItem[] {
  return orderItems.map((row, index) => {
    const qty = Number(row.quantity ?? row.qty ?? 1);
    const unitId = String(row.unit_id ?? '');
    const unitName = String(row.unit_name ?? row.unit ?? 'Pcs');
    const unitPrice = Number(row.price ?? row.base_price ?? 0);
    return {
      id: String(row.variant_id ?? row.product_id ?? row.assembled_id ?? row.id ?? `${orderId}-${index}`),
      product_id: String(row.product_id ?? ''),
      variant_id: row.variant_id ? String(row.variant_id) : null,
      assembled_id: row.assembled_id ? String(row.assembled_id) : null,
      name: String(row.name ?? row.product_name ?? 'Produk pesanan'),
      image_url: row.image_url,
      price: unitPrice,
      stock: Math.max(qty, Number(row.stock ?? qty)),
      units: [{ unit_id: unitId, name: unitName, price: unitPrice, is_base: true }],
      warehouse_id: row.warehouse_id ?? null,
      warehouse: row.warehouse_name,
      qty,
      unit_id: unitId,
      unit_name: unitName,
      unit_price: unitPrice,
    };
  });
}
