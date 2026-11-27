import { useCallback, useEffect, useState } from 'react';
import { getOrderCreateManpower, getOrderCreateProducts } from '../services/order-create.service';
import type { OrderMode } from '../types/order.types';
import type { OrderCreateManpower, OrderCreateProduct } from '../types/order-create.types';

export function useOrderCreateData(token: string | null, mode: OrderMode, contextUuid: string) {
  const [products, setProducts] = useState<OrderCreateProduct[]>([]);
  const [manpower, setManpower] = useState<OrderCreateManpower[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [manpowerError, setManpowerError] = useState('');

  const load = useCallback(async (refresh = false) => {
    if (!token || !contextUuid) {
      setProducts([]);
      setManpower([]);
      setLoading(false);
      return;
    }
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    setManpowerError('');
    try {
      const nextProducts = await getOrderCreateProducts(token, mode, contextUuid);
      let nextManpower: OrderCreateManpower[] = [];
      if (mode === 'UNIT') {
        try {
          nextManpower = await getOrderCreateManpower(token, contextUuid);
        } catch (cause) {
          setManpowerError(cause instanceof Error ? cause.message : 'Data PIC / manpower gagal dimuat.');
        }
      }
      setProducts(nextProducts);
      setManpower(nextManpower);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Data katalog pesanan gagal dimuat.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [contextUuid, mode, token]);

  useEffect(() => { void load(); }, [load]);
  return { products, manpower, loading, refreshing, error, manpowerError, reload: () => load(true) };
}
