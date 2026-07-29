//===========================================
// D:\aruna\apps\web\hooks\useStockHistory.ts
//===========================================

import { useEffect, useState } from 'react';
import { InventoryAPI } from '@/lib/inventory.api';

export function useStockHistory(filters?: any) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    InventoryAPI.getStockHistory(filters)
      .then(res => setData(res.data))
      .finally(() => setLoading(false));
  }, [JSON.stringify(filters)]);

  return { data, loading };
}
