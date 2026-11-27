import { useCallback, useEffect, useState } from 'react';
import { createStockIn, getStockInProducts, getStockInWarehouses } from '../services/stock-in.service';
import type { CreateStockInPayload, StockInMode, StockInProduct, StockInWarehouse } from '../types/stock-in.types';

export function useStockInCreate(token: string | null, mode: StockInMode, contextUuid: string) {
  const [warehouses, setWarehouses] = useState<StockInWarehouse[]>([]);
  const [products, setProducts] = useState<StockInProduct[]>([]);
  const [warehouseId, setWarehouseIdState] = useState('');
  const [loadingWarehouses, setLoadingWarehouses] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || !contextUuid) { setLoadingWarehouses(false); return; }
    let active = true;
    setLoadingWarehouses(true);
    void getStockInWarehouses(token, mode, contextUuid)
      .then((rows) => { if (active) setWarehouses(rows); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Data gudang gagal dimuat.'); })
      .finally(() => { if (active) setLoadingWarehouses(false); });
    return () => { active = false; };
  }, [token, mode, contextUuid]);

  useEffect(() => {
    if (!token || !contextUuid || !warehouseId) { setProducts([]); setLoadingProducts(false); return; }
    let active = true;
    setLoadingProducts(true);
    setError('');
    void getStockInProducts(token, mode, contextUuid, warehouseId)
      .then((rows) => { if (active) setProducts(rows); })
      .catch((cause) => { if (active) { setProducts([]); setError(cause instanceof Error ? cause.message : 'Produk gagal dimuat.'); } })
      .finally(() => { if (active) setLoadingProducts(false); });
    return () => { active = false; };
  }, [token, mode, contextUuid, warehouseId]);

  const setWarehouseId = useCallback((value: string) => {
    setWarehouseIdState(value);
    setProducts([]);
    setError('');
  }, []);

  const save = useCallback(async (payload: CreateStockInPayload) => {
    if (!token || !contextUuid) throw new Error('Scope inventory belum tersedia.');
    setSaving(true);
    setError('');
    try { return await createStockIn(token, mode, contextUuid, payload); }
    catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Stock In gagal disimpan.';
      setError(message);
      throw cause;
    } finally { setSaving(false); }
  }, [token, mode, contextUuid]);

  return { warehouses, products, warehouseId, setWarehouseId, loadingWarehouses, loadingProducts, saving, error, setError, save };
}
