//==================================================================
//apps\mobile\src\features\tenant-unit\penjualan\hooks\usePosCart.ts
//==================================================================
import { useMemo, useState } from 'react';
import { calculateTotals } from '../utils/calculator';
import type { PosCartItem, PosProduct, PosSettings } from '../types/penjualan.types';

export function usePosCart(settings: PosSettings) {
  const [items, setItems] = useState<PosCartItem[]>([]);
  const totals = useMemo(() => calculateTotals(items, settings), [items, settings]);

  const add = (product: PosProduct) => {
    if (product.stock <= 0) return;
    setItems((current) => {
      const previous = current.find((item) => item.id === product.id);
      if (previous) return current.map((item) => item.id === product.id ? { ...item, qty: Math.min(item.qty + 1, item.stock) } : item);
      const unit = product.units.find((entry) => entry.is_base) ?? product.units[0];
      return [...current, { ...product, qty: 1, unit_id: unit?.unit_id ?? '', unit_name: unit?.name ?? 'Pcs', unit_price: unit?.price ?? product.price }];
    });
  };

  const setQty = (id: string, qty: number) => setItems((current) => current.map((item) => item.id === id ? { ...item, qty: Math.min(Math.max(qty, 1), Math.max(item.stock, 1)) } : item));
  const setUnit = (id: string, unitId: string) => setItems((current) => current.map((item) => {
    if (item.id !== id) return item;
    const unit = item.units.find((entry) => entry.unit_id === unitId);
    return unit ? { ...item, unit_id: unit.unit_id, unit_name: unit.name, unit_price: unit.price } : item;
  }));
  const remove = (id: string) => setItems((current) => current.filter((item) => item.id !== id));
  const clear = () => setItems([]);

  return { items, totals, add, setQty, setUnit, remove, clear };
}
