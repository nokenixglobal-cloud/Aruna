//==================================================================
//apps\mobile\src\features\tenant-unit\products\hooks\useProducts.ts
//==================================================================
import { useCallback, useEffect, useState } from 'react';
import type { ManagedProduct, ProductScope } from '../types/product.types';
import { getProducts } from '../services/products.service';

export function useProducts(token: string | null, scope: ProductScope) {
  const [products, setProducts] = useState<ManagedProduct[]>([]); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => { if (!token) return; refresh ? setRefreshing(true) : setLoading(true); setError(''); try { setProducts(await getProducts(token, scope)); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Produk gagal dimuat.'); } finally { setLoading(false); setRefreshing(false); } }, [scope.contextUuid, scope.mode, scope.tenantId, scope.unitUuid, token]);
  useEffect(() => { void reload(); }, [reload]);
  return { products, loading, refreshing, error, reload };
}
